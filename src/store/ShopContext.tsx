import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  writeBatch,
} from 'firebase/firestore'
import { starterProducts } from '../data/products'
import { defaultSettings } from '../data/shop'
import { auth, db } from '../lib/firebase'
import {
  asProduct,
  availableOf,
  productNeedsMigration,
  slugId,
} from '../lib/stock'
import type {
  CartItem,
  Order,
  OrderStatus,
  Product,
  ShopSettings,
  StaffMember,
  StaffRole,
  StockMovement,
  StockMovementType,
  Variant,
} from '../types'

const CART_KEY = 'das-cart'

type CheckoutInput = {
  customerName: string
  phone: string
  viber: string
  fulfillment: 'pickup' | 'delivery'
  address: string
}

type ProductInput = Omit<Product, 'id'> & { id?: string }

type StockAdjustInput = {
  productId: string
  variantId: string
  type: 'receive' | 'damage' | 'count'
  quantity: number
  note: string
}

type ShopContextValue = {
  products: Product[]
  visibleProducts: Product[]
  cart: CartItem[]
  orders: Order[]
  movements: StockMovement[]
  settings: ShopSettings
  staff: StaffMember[]
  role: StaffRole | null
  staffUid: string
  staffEmail: string
  canClaimAdmin: boolean
  isAdmin: boolean
  isWorker: boolean
  isStaff: boolean
  authReady: boolean
  ready: boolean
  shopError: string
  cartCount: number
  addToCart: (productId: string, variantId: string, quantity?: number) => string | null
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void
  removeFromCart: (productId: string, variantId: string) => void
  checkout: (input: CheckoutInput) => Promise<Order | string>
  getOrder: (orderId: string) => Promise<Order | null>
  loginAdmin: (email: string, password: string) => Promise<boolean>
  logoutAdmin: () => Promise<void>
  claimAdminRole: () => Promise<string | null>
  saveStaffMember: (uid: string, email: string, role: StaffRole) => Promise<string | null>
  recordShopSale: (
    productId: string,
    variantId: string,
    quantity: number,
  ) => Promise<string | null>
  saveProduct: (input: ProductInput) => Promise<string | null>
  adjustStock: (input: StockAdjustInput) => Promise<string | null>
  confirmPayment: (orderId: string, note: string) => Promise<string | null>
  advanceOrder: (orderId: string, status: OrderStatus) => Promise<string | null>
  cancelOrder: (orderId: string) => Promise<string | null>
  saveSettings: (settings: ShopSettings) => Promise<string | null>
}

const ShopContext = createContext<ShopContextValue | null>(null)

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function nextOrderId() {
  return `ORD-${Date.now()}`
}

function asStatus(value: unknown): OrderStatus {
  if (value === 'ready') return 'ready_for_pickup'
  const allowed: OrderStatus[] = [
    'awaiting_payment',
    'paid',
    'packing',
    'ready_for_pickup',
    'out_for_delivery',
    'completed',
    'cancelled',
  ]
  return allowed.includes(value as OrderStatus)
    ? (value as OrderStatus)
    : 'awaiting_payment'
}

function asOrder(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    createdAt: String(data.createdAt ?? ''),
    customerName: String(data.customerName ?? ''),
    phone: String(data.phone ?? ''),
    viber: String(data.viber ?? ''),
    fulfillment: data.fulfillment === 'delivery' ? 'delivery' : 'pickup',
    address: String(data.address ?? ''),
    items: Array.isArray(data.items) ? (data.items as Order['items']) : [],
    total: Number(data.total ?? 0),
    status: asStatus(data.status),
    channel: data.channel === 'shop' ? 'shop' : 'web',
    paymentConfirmedAt: String(data.paymentConfirmedAt ?? ''),
    paymentNote: String(data.paymentNote ?? ''),
    confirmedBy: String(data.confirmedBy ?? ''),
  }
}

function asSettings(data: Record<string, unknown> | undefined): ShopSettings {
  return {
    name: String(data?.name ?? defaultSettings.name),
    tagline: String(data?.tagline ?? defaultSettings.tagline),
    viberNumber: String(data?.viberNumber ?? defaultSettings.viberNumber),
    pickupAddress: String(data?.pickupAddress ?? defaultSettings.pickupAddress),
    paymentInstructions: String(
      data?.paymentInstructions ?? defaultSettings.paymentInstructions,
    ),
  }
}

function asMovement(id: string, data: Record<string, unknown>): StockMovement {
  return {
    id,
    createdAt: String(data.createdAt ?? ''),
    productId: String(data.productId ?? ''),
    productName: String(data.productName ?? ''),
    variantId: String(data.variantId ?? ''),
    variantLabel: String(data.variantLabel ?? ''),
    type: (data.type as StockMovementType) ?? 'count',
    quantity: Number(data.quantity ?? 0),
    onHandAfter: Number(data.onHandAfter ?? 0),
    reservedAfter: Number(data.reservedAfter ?? 0),
    note: String(data.note ?? ''),
  }
}

function movementDoc(
  product: Product,
  variant: Variant,
  type: StockMovementType,
  quantity: number,
  note: string,
): Omit<StockMovement, 'id'> {
  return {
    createdAt: new Date().toISOString(),
    productId: product.id,
    productName: product.name,
    variantId: variant.id,
    variantLabel: variant.label,
    type,
    quantity,
    onHandAfter: variant.onHand,
    reservedAfter: variant.reserved,
    note,
  }
}

async function writeMovements(entries: Array<Omit<StockMovement, 'id'>>) {
  if (entries.length === 0) return
  try {
    const batch = writeBatch(db)
    for (const entry of entries) {
      batch.set(doc(collection(db, 'stockHistory')), entry)
    }
    await batch.commit()
  } catch {
    // History needs the latest firestore.rules. Stock and orders still save without it.
  }
}

async function seedStarterProducts() {
  const batch = writeBatch(db)
  for (const product of starterProducts) {
    batch.set(doc(db, 'products', product.id), product)
  }
  batch.set(doc(db, 'settings', 'shop'), defaultSettings)
  await batch.commit()
}

function applyVariantChange(
  product: Product,
  variantId: string,
  updater: (variant: Variant) => Variant,
) {
  return {
    ...product,
    variants: product.variants.map((variant) =>
      variant.id === variantId ? updater(variant) : variant,
    ),
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>(() => readJson(CART_KEY, []))
  const [orders, setOrders] = useState<Order[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [settings, setSettings] = useState<ShopSettings>(defaultSettings)
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [role, setRole] = useState<StaffRole | null>(null)
  const [staffUid, setStaffUid] = useState('')
  const [staffEmail, setStaffEmail] = useState('')
  const [canClaimAdmin, setCanClaimAdmin] = useState(false)
  const [authReady, setAuthReady] = useState(false)
  const [ready, setReady] = useState(false)
  const [shopError, setShopError] = useState('')
  const isAdmin = role === 'admin'
  const isWorker = role === 'worker'
  const isStaff = isAdmin || isWorker
  const isAdminRef = useRef(false)
  const seedingRef = useRef(false)

  useEffect(() => {
    isAdminRef.current = isAdmin
  }, [isAdmin])

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setAuthReady(false)
      void (async () => {
        if (!user) {
          setRole(null)
          setStaffUid('')
          setStaffEmail('')
          setCanClaimAdmin(false)
          setStaff([])
          setAuthReady(true)
          return
        }

        setStaffUid(user.uid)
        setStaffEmail(user.email ?? '')
        try {
          const staffSnap = await getDoc(doc(db, 'staff', user.uid))
          const staffRole = staffSnap.exists() ? staffSnap.data().role : null
          setRole(staffRole === 'admin' || staffRole === 'worker' ? staffRole : null)

          const bootstrapSnap = await getDoc(doc(db, 'settings', 'staffBootstrap'))
          setCanClaimAdmin(!staffSnap.exists() && !bootstrapSnap.exists())
        } catch {
          setRole(null)
          setCanClaimAdmin(false)
        }
        setAuthReady(true)
      })()
    })
  }, [])

  useEffect(() => {
    let migrating = false
    const productsQuery = query(collection(db, 'products'))

    const stopProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        if (snapshot.empty) {
          setProducts([])
          setReady(true)
          return
        }

        const nextProducts = snapshot.docs
          .map((item) => asProduct(item.id, item.data()))
          .sort((a, b) => a.name.localeCompare(b.name))
        setProducts(nextProducts)
        setReady(true)
        setShopError('')

        const stale = snapshot.docs.filter((item) => productNeedsMigration(item.data()))
        if (isAdminRef.current && stale.length > 0 && !migrating) {
          migrating = true
          const batch = writeBatch(db)
          for (const item of stale) {
            batch.set(doc(db, 'products', item.id), asProduct(item.id, item.data()))
          }
          void batch.commit().finally(() => {
            migrating = false
          })
        }
      },
      (error) => {
        setShopError(error.message)
        setReady(true)
      },
    )

    const stopSettings = onSnapshot(
      doc(db, 'settings', 'shop'),
      (snapshot) => {
        if (!snapshot.exists()) {
          void setDoc(doc(db, 'settings', 'shop'), defaultSettings).catch(() => undefined)
          setSettings(defaultSettings)
          return
        }
        setSettings(asSettings(snapshot.data()))
      },
      () => {
        setSettings(defaultSettings)
      },
    )

    return () => {
      stopProducts()
      stopSettings()
    }
  }, [isAdmin])

  useEffect(() => {
    if (!isStaff) {
      setOrders([])
      setMovements([])
      setStaff([])
      return
    }

    const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
    const stopOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(snapshot.docs.map((item) => asOrder(item.id, item.data())))
      },
      (error) => setShopError(error.message),
    )

    if (!isAdmin) {
      setMovements([])
      setStaff([])
      return () => {
        stopOrders()
      }
    }

    const historyQuery = query(collection(db, 'stockHistory'), orderBy('createdAt', 'desc'))
    const stopHistory = onSnapshot(
      historyQuery,
      (snapshot) => {
        setMovements(snapshot.docs.map((item) => asMovement(item.id, item.data())))
      },
      () => {
        setMovements([])
      },
    )

    const stopStaff = onSnapshot(
      collection(db, 'staff'),
      (snapshot) => {
        setStaff(
          snapshot.docs.map((item) => ({
            id: item.id,
            email: String(item.data().email ?? ''),
            role: item.data().role === 'worker' ? 'worker' : 'admin',
          })),
        )
      },
      () => {
        setStaff([])
      },
    )

    return () => {
      stopOrders()
      stopHistory()
      stopStaff()
    }
  }, [isAdmin, isStaff])

  useEffect(() => {
    if (!isAdmin || !ready || products.length > 0 || seedingRef.current) return
    seedingRef.current = true
    void seedStarterProducts()
      .catch((error: unknown) => {
        seedingRef.current = false
        setShopError(
          error instanceof Error
            ? error.message
            : 'Could not create starter products in Firestore.',
        )
      })
  }, [isAdmin, products.length, ready])

  function saveCart(next: CartItem[]) {
    setCart(next)
    localStorage.setItem(CART_KEY, JSON.stringify(next))
  }

  function findVariant(productId: string, variantId: string) {
    const product = products.find((item) => item.id === productId)
    const variant = product?.variants.find((item) => item.id === variantId)
    return { product, variant }
  }

  const value = useMemo<ShopContextValue>(() => {
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
    const visibleProducts = products.filter((product) => product.active)

    return {
      products,
      visibleProducts,
      cart,
      orders,
      movements,
      settings,
      staff,
      role,
      staffUid,
      staffEmail,
      canClaimAdmin,
      isAdmin,
      isWorker,
      isStaff,
      authReady,
      ready,
      shopError,
      cartCount,
      addToCart(productId, variantId, quantity = 1) {
        const { product, variant } = findVariant(productId, variantId)
        if (!product?.active || !variant) return 'This option is not available.'
        const existing = cart.find(
          (item) => item.productId === productId && item.variantId === variantId,
        )
        const nextQty = (existing?.quantity ?? 0) + quantity
        if (nextQty > availableOf(variant)) return 'Not enough stock for this item.'
        const next = existing
          ? cart.map((item) =>
              item.productId === productId && item.variantId === variantId
                ? { ...item, quantity: nextQty }
                : item,
            )
          : [...cart, { productId, variantId, quantity }]
        saveCart(next)
        return null
      },
      updateCartQuantity(productId, variantId, quantity) {
        const { variant } = findVariant(productId, variantId)
        if (!variant) return
        if (quantity <= 0) {
          saveCart(
            cart.filter(
              (item) => !(item.productId === productId && item.variantId === variantId),
            ),
          )
          return
        }
        const safeQty = Math.min(quantity, availableOf(variant))
        saveCart(
          cart.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: safeQty }
              : item,
          ),
        )
      },
      removeFromCart(productId, variantId) {
        saveCart(
          cart.filter(
            (item) => !(item.productId === productId && item.variantId === variantId),
          ),
        )
      },
      async checkout(input) {
        if (!input.customerName.trim() || !input.phone.trim() || !input.viber.trim()) {
          return 'Please fill name, phone, and Viber number.'
        }
        if (input.fulfillment === 'delivery' && !input.address.trim()) {
          return 'Please enter a delivery address.'
        }
        if (cart.length === 0) return 'Your cart is empty.'

        try {
          const history: Array<Omit<StockMovement, 'id'>> = []
          const order = await runTransaction(db, async (transaction) => {
            history.length = 0
            const productIds = [...new Set(cart.map((item) => item.productId))]
            const productRefs = productIds.map((id) => doc(db, 'products', id))
            const productSnaps = await Promise.all(
              productRefs.map((ref) => transaction.get(ref)),
            )
            const liveProducts = new Map<string, Product>()

            productSnaps.forEach((snap, index) => {
              if (!snap.exists()) {
                throw new Error('A cart item is no longer available.')
              }
              liveProducts.set(productIds[index], asProduct(snap.id, snap.data()))
            })

            const items: Order['items'] = []
            for (const item of cart) {
              const product = liveProducts.get(item.productId)
              const variant = product?.variants.find((entry) => entry.id === item.variantId)
              if (!product?.active || !variant) {
                throw new Error('A cart item is no longer available.')
              }
              if (item.quantity > availableOf(variant)) {
                throw new Error(
                  `${product.name} (${variant.label}) just sold out or does not have enough stock.`,
                )
              }
              items.push({
                ...item,
                name: product.name,
                variantLabel: variant.label,
                price: product.price,
              })
            }

            for (const product of liveProducts.values()) {
              let nextProduct = product
              for (const item of cart.filter((entry) => entry.productId === product.id)) {
                nextProduct = applyVariantChange(nextProduct, item.variantId, (variant) => ({
                  ...variant,
                  reserved: variant.reserved + item.quantity,
                }))
                const variant = nextProduct.variants.find((entry) => entry.id === item.variantId)
                if (variant) {
                  history.push(
                    movementDoc(
                      nextProduct,
                      variant,
                      'web_reserve',
                      item.quantity,
                      'Reserved for website order',
                    ),
                  )
                }
              }
              transaction.set(doc(db, 'products', product.id), nextProduct)
            }

            const nextOrder: Order = {
              id: nextOrderId(),
              createdAt: new Date().toISOString(),
              customerName: input.customerName.trim(),
              phone: input.phone.trim(),
              viber: input.viber.trim(),
              fulfillment: input.fulfillment,
              address:
                input.fulfillment === 'pickup'
                  ? settings.pickupAddress
                  : input.address.trim(),
              items,
              total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
              status: 'awaiting_payment',
              channel: 'web',
              paymentConfirmedAt: '',
              paymentNote: '',
              confirmedBy: '',
            }

            transaction.set(doc(db, 'orders', nextOrder.id), nextOrder)
            return nextOrder
          })

          await writeMovements(history)
          saveCart([])
          return order
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not place this order.'
        }
      },
      async getOrder(orderId) {
        const snapshot = await getDoc(doc(db, 'orders', orderId.trim()))
        if (!snapshot.exists()) return null
        return asOrder(snapshot.id, snapshot.data())
      },
      async loginAdmin(email, password) {
        try {
          await signInWithEmailAndPassword(auth, email.trim(), password)
          return true
        } catch {
          return false
        }
      },
      async logoutAdmin() {
        await signOut(auth)
      },
      async claimAdminRole() {
        const user = auth.currentUser
        if (!user) return 'Please sign in first.'
        try {
          const bootstrapSnap = await getDoc(doc(db, 'settings', 'staffBootstrap'))
          if (bootstrapSnap.exists()) {
            return 'An admin is already set. Ask the owner to add your worker role.'
          }
          await setDoc(doc(db, 'staff', user.uid), {
            email: user.email ?? '',
            role: 'admin',
          })
          await setDoc(doc(db, 'settings', 'staffBootstrap'), {
            claimed: true,
            adminUid: user.uid,
            claimedAt: new Date().toISOString(),
          })
          setRole('admin')
          setCanClaimAdmin(false)
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not set the admin role.'
        }
      },
      async saveStaffMember(uid, email, nextRole) {
        const cleanUid = uid.trim()
        if (!cleanUid) return 'Enter the worker User UID from Firebase Authentication.'
        try {
          await setDoc(doc(db, 'staff', cleanUid), {
            email: email.trim(),
            role: nextRole,
          })
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not save this staff role.'
        }
      },
      async recordShopSale(productId, variantId, quantity) {
        if (quantity < 1) return 'Quantity must be at least 1.'

        try {
          const history: Array<Omit<StockMovement, 'id'>> = []
          await runTransaction(db, async (transaction) => {
            history.length = 0
            const productRef = doc(db, 'products', productId)
            const productSnap = await transaction.get(productRef)
            if (!productSnap.exists()) throw new Error('Choose a product option.')

            const product = asProduct(productSnap.id, productSnap.data())
            const variant = product.variants.find((item) => item.id === variantId)
            if (!variant) throw new Error('Choose a product option.')
            if (quantity > availableOf(variant)) {
              throw new Error('Not enough stock for this shop sale.')
            }

            const nextProduct = applyVariantChange(product, variantId, (option) => ({
              ...option,
              onHand: option.onHand - quantity,
            }))
            const nextVariant = nextProduct.variants.find((item) => item.id === variantId)
            transaction.set(productRef, nextProduct)
            if (nextVariant) {
              history.push(
                movementDoc(nextProduct, nextVariant, 'shop_sale', quantity, 'Walk-in shop sale'),
              )
            }

            const order: Order = {
              id: nextOrderId(),
              createdAt: new Date().toISOString(),
              customerName: 'Walk-in customer',
              phone: '-',
              viber: '-',
              fulfillment: 'pickup',
              address: settings.pickupAddress,
              items: [
                {
                  productId,
                  variantId,
                  quantity,
                  name: product.name,
                  variantLabel: variant.label,
                  price: product.price,
                },
              ],
              total: product.price * quantity,
              status: 'completed',
              channel: 'shop',
              paymentConfirmedAt: new Date().toISOString(),
              paymentNote: 'Paid in shop',
              confirmedBy: auth.currentUser?.email ?? 'admin',
            }
            transaction.set(doc(db, 'orders', order.id), order)
          })
          await writeMovements(history)
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not save this shop sale.'
        }
      },
      async saveProduct(input) {
        if (!input.name.trim() || input.variants.length === 0) {
          return 'Please enter a product name and at least one option.'
        }
        const id = input.id?.trim() || slugId(input.name)
        const product: Product = {
          id,
          name: input.name.trim(),
          category: input.category,
          price: Math.max(0, Math.floor(input.price)),
          description: input.description.trim(),
          color: input.color || '#334155',
          imageUrl: input.imageUrl.trim(),
          active: input.active,
          variants: input.variants.map((variant, index) => ({
            id: variant.id || `${id}-opt-${index + 1}`,
            label: variant.label.trim() || `Option ${index + 1}`,
            onHand: Math.max(0, Math.floor(variant.onHand)),
            reserved: Math.max(0, Math.floor(variant.reserved)),
          })),
        }
        try {
          await setDoc(doc(db, 'products', id), product)
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not save this product.'
        }
      },
      async adjustStock(input) {
        const quantity = Math.floor(input.quantity)
        if (input.type !== 'count' && quantity < 1) return 'Enter a quantity of at least 1.'
        if (input.type === 'count' && quantity < 0) return 'Counted stock cannot be negative.'

        try {
          const history: Array<Omit<StockMovement, 'id'>> = []
          await runTransaction(db, async (transaction) => {
            history.length = 0
            const productRef = doc(db, 'products', input.productId)
            const productSnap = await transaction.get(productRef)
            if (!productSnap.exists()) throw new Error('Product not found.')
            const product = asProduct(productSnap.id, productSnap.data())
            const variant = product.variants.find((item) => item.id === input.variantId)
            if (!variant) throw new Error('Option not found.')

            let nextVariant = variant
            if (input.type === 'receive') {
              nextVariant = { ...variant, onHand: variant.onHand + quantity }
            } else if (input.type === 'damage') {
              if (quantity > availableOf(variant)) {
                throw new Error('Cannot remove more than the available quantity.')
              }
              nextVariant = { ...variant, onHand: variant.onHand - quantity }
            } else {
              if (quantity < variant.reserved) {
                throw new Error(
                  'Counted stock cannot be lower than reserved website orders.',
                )
              }
              nextVariant = { ...variant, onHand: quantity }
            }

            const nextProduct = applyVariantChange(product, input.variantId, () => nextVariant)
            transaction.set(productRef, nextProduct)
            history.push(
              movementDoc(
                nextProduct,
                nextVariant,
                input.type,
                quantity,
                input.note.trim() || input.type,
              ),
            )
          })
          await writeMovements(history)
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not update stock.'
        }
      },
      async confirmPayment(orderId, note) {
        try {
          const history: Array<Omit<StockMovement, 'id'>> = []
          await runTransaction(db, async (transaction) => {
            history.length = 0
            const orderRef = doc(db, 'orders', orderId)
            const orderSnap = await transaction.get(orderRef)
            if (!orderSnap.exists()) throw new Error('Order not found.')
            const order = asOrder(orderSnap.id, orderSnap.data())
            if (order.status !== 'awaiting_payment') {
              throw new Error('This order is not waiting for payment.')
            }

            const productIds = [...new Set(order.items.map((item) => item.productId))]
            const productSnaps = await Promise.all(
              productIds.map((id) => transaction.get(doc(db, 'products', id))),
            )
            const liveProducts = new Map<string, Product>()
            productSnaps.forEach((snap, index) => {
              if (!snap.exists()) throw new Error('A product on this order is missing.')
              liveProducts.set(productIds[index], asProduct(snap.id, snap.data()))
            })

            for (const product of liveProducts.values()) {
              let nextProduct = product
              for (const item of order.items.filter((entry) => entry.productId === product.id)) {
                nextProduct = applyVariantChange(nextProduct, item.variantId, (variant) => ({
                  ...variant,
                  reserved: Math.max(0, variant.reserved - item.quantity),
                  onHand: Math.max(0, variant.onHand - item.quantity),
                }))
                const variant = nextProduct.variants.find((entry) => entry.id === item.variantId)
                if (variant) {
                  history.push(
                    movementDoc(
                      nextProduct,
                      variant,
                      'web_confirm',
                      item.quantity,
                      `Payment confirmed for ${order.id}`,
                    ),
                  )
                }
              }
              transaction.set(doc(db, 'products', product.id), nextProduct)
            }

            transaction.set(orderRef, {
              ...order,
              status: 'paid',
              paymentConfirmedAt: new Date().toISOString(),
              paymentNote: note.trim(),
              confirmedBy: auth.currentUser?.email ?? 'admin',
            })
          })
          await writeMovements(history)
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not confirm payment.'
        }
      },
      async advanceOrder(orderId, status) {
        const orderSnap = await getDoc(doc(db, 'orders', orderId))
        if (!orderSnap.exists()) return 'Order not found.'
        const order = asOrder(orderSnap.id, orderSnap.data())
        if (order.status === 'awaiting_payment' || order.status === 'cancelled') {
          return 'Confirm payment before packing or handing over this order.'
        }
        const allowed: Record<OrderStatus, OrderStatus[]> = {
          awaiting_payment: [],
          paid: ['packing'],
          packing:
            order.fulfillment === 'pickup' ? ['ready_for_pickup'] : ['out_for_delivery'],
          ready_for_pickup: ['completed'],
          out_for_delivery: ['completed'],
          completed: [],
          cancelled: [],
        }
        if (!allowed[order.status].includes(status)) {
          return 'That status change is not allowed.'
        }
        await setDoc(doc(db, 'orders', orderId), { ...order, status })
        return null
      },
      async cancelOrder(orderId) {
        try {
          const history: Array<Omit<StockMovement, 'id'>> = []
          await runTransaction(db, async (transaction) => {
            history.length = 0
            const orderRef = doc(db, 'orders', orderId)
            const orderSnap = await transaction.get(orderRef)
            if (!orderSnap.exists()) throw new Error('Order not found.')
            const order = asOrder(orderSnap.id, orderSnap.data())
            if (order.status === 'cancelled' || order.status === 'completed') {
              throw new Error('This order cannot be cancelled.')
            }

            const productIds = [...new Set(order.items.map((item) => item.productId))]
            const productSnaps = await Promise.all(
              productIds.map((id) => transaction.get(doc(db, 'products', id))),
            )
            const liveProducts = new Map<string, Product>()
            productSnaps.forEach((snap, index) => {
              if (snap.exists()) {
                liveProducts.set(productIds[index], asProduct(snap.id, snap.data()))
              }
            })

            for (const product of liveProducts.values()) {
              let nextProduct = product
              for (const item of order.items.filter((entry) => entry.productId === product.id)) {
                nextProduct = applyVariantChange(nextProduct, item.variantId, (variant) => {
                  if (order.status === 'awaiting_payment') {
                    return {
                      ...variant,
                      reserved: Math.max(0, variant.reserved - item.quantity),
                    }
                  }
                  return {
                    ...variant,
                    onHand: variant.onHand + item.quantity,
                  }
                })
                const variant = nextProduct.variants.find((entry) => entry.id === item.variantId)
                if (variant) {
                  history.push(
                    movementDoc(
                      nextProduct,
                      variant,
                      'web_cancel',
                      item.quantity,
                      `Cancelled ${order.id}`,
                    ),
                  )
                }
              }
              transaction.set(doc(db, 'products', product.id), nextProduct)
            }

            transaction.set(orderRef, { ...order, status: 'cancelled' })
          })
          await writeMovements(history)
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not cancel this order.'
        }
      },
      async saveSettings(next) {
        try {
          await setDoc(doc(db, 'settings', 'shop'), next)
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'Could not save settings.'
        }
      },
    }
  }, [
    products,
    cart,
    orders,
    movements,
    settings,
    staff,
    role,
    staffUid,
    staffEmail,
    canClaimAdmin,
    isAdmin,
    isWorker,
    isStaff,
    authReady,
    ready,
    shopError,
  ])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error('useShop must be used inside ShopProvider')
  return context
}
