export type Category = 'Clothes' | 'Umbrella' | 'Bags' | 'Daily'

export type Variant = {
  id: string
  label: string
  onHand: number
  reserved: number
}

export type Product = {
  id: string
  name: string
  category: Category
  price: number
  description: string
  color: string
  imageUrl: string
  active: boolean
  variants: Variant[]
}

export type CartItem = {
  productId: string
  variantId: string
  quantity: number
}

export type OrderStatus =
  | 'awaiting_payment'
  | 'paid'
  | 'packing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled'

export type Order = {
  id: string
  createdAt: string
  customerName: string
  phone: string
  viber: string
  fulfillment: 'pickup' | 'delivery'
  address: string
  items: Array<CartItem & { name: string; variantLabel: string; price: number }>
  total: number
  status: OrderStatus
  channel: 'web' | 'shop'
  paymentConfirmedAt: string
  paymentNote: string
  confirmedBy: string
}

export type StockMovementType =
  | 'receive'
  | 'damage'
  | 'count'
  | 'web_reserve'
  | 'web_confirm'
  | 'web_cancel'
  | 'shop_sale'

export type StockMovement = {
  id: string
  createdAt: string
  productId: string
  productName: string
  variantId: string
  variantLabel: string
  type: StockMovementType
  quantity: number
  onHandAfter: number
  reservedAfter: number
  note: string
}

export type ShopSettings = {
  name: string
  tagline: string
  viberNumber: string
  pickupAddress: string
  paymentInstructions: string
}

export type Language = 'en' | 'my'

export type StaffRole = 'admin' | 'worker'

export type StaffMember = {
  id: string
  email: string
  role: StaffRole
}
