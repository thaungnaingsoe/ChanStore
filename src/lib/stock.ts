import type { Product, Variant } from '../types'

export function availableOf(variant: Variant) {
  return Math.max(0, variant.onHand - variant.reserved)
}

export function productAvailable(product: Product) {
  return product.variants.reduce((sum, variant) => sum + availableOf(variant), 0)
}

export function asVariant(raw: unknown): Variant {
  const data = (raw ?? {}) as Record<string, unknown>
  const onHand = Number(data.onHand ?? data.stock ?? 0)
  const reserved = Number(data.reserved ?? 0)
  return {
    id: String(data.id ?? ''),
    label: String(data.label ?? ''),
    onHand: Number.isFinite(onHand) ? Math.max(0, onHand) : 0,
    reserved: Number.isFinite(reserved) ? Math.max(0, reserved) : 0,
  }
}

export function asProduct(id: string, data: Record<string, unknown>): Product {
  const variants = Array.isArray(data.variants) ? data.variants.map(asVariant) : []
  return {
    id,
    name: String(data.name ?? ''),
    category: (data.category as Product['category']) ?? 'Daily',
    price: Number(data.price ?? 0),
    description: String(data.description ?? ''),
    color: String(data.color ?? '#334155'),
    imageUrl: String(data.imageUrl ?? ''),
    active: data.active !== false,
    variants,
  }
}

export function productNeedsMigration(data: Record<string, unknown>) {
  if (data.active === undefined || data.imageUrl === undefined) return true
  if (!Array.isArray(data.variants)) return true
  return data.variants.some((item) => {
    const variant = (item ?? {}) as Record<string, unknown>
    return variant.onHand === undefined || variant.reserved === undefined
  })
}

export function slugId(name: string) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return `${slug || 'item'}-${Date.now().toString(36)}`
}
