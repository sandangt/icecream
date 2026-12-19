//#region Core entites
export interface Session {
  accessToken: string
  refreshToken: string
  userId: string
  username: string
  name: string
  email: string
  firstName: string
  lastName: string
  expiresAt: number
}

export interface Customer {
  userId: string
  email: string
  username: string
  phone: string
  firstName: string
  lastName: string
  status: string
}

export interface Category {
  id: string
  slug: string
  name: string
  description: string
  createdAt: number
  modifiedAt: number
}

export interface Product {
  id: string
  name: string
  slug: string
  briefDescription?: string
  description?: string
  status: string
  price: number
  sku: string
  isFeatured: boolean
  stockQuantity: number
  metaTitle?: string
  metaKeyword?: string
  metaDescription?: string
  createdAt: number
  modifiedAt: number
}

export interface Media {
  id: string
  description: string
  relativePath: string
  type: string
  createdAt: number
  modifiedAt: number
}

export interface Address {
  id: string
  contactName: string
  phone: string
  addressLine1: string
  addressLine2: string
  city: string
  zipCode: string
  district: string
  stateOrProvince: string
  country: string
  isPrimary?: boolean
}

export interface Stock {
  id: string
  quantity: number
  reservedQuantity: number
  createdAt: number
  modifiedAt: number
}

export interface CartItem {
  id: string
  quantity: number
  product: ProductExtended
}

export interface Cart {
  id: string
  cartItems: CartItem[]
  totalItems?: number
  totalCost?: number
}

export interface Feedback {
  id: string
  content: string
  star: number
  createdAt: number
  modifiedAt: number
}

export interface Order {
  id: string
  note?: string
  discount?: number
  totalPrice: number
  deliveryFee: number
  deliveryMethod: string
  paymentMethod: string
  orderStatus: string
  deliveryStatus?: string
  paymentStatus: string
  paymentUrl?: string
  createdAt: number
  modifiedAt: number
}

export interface OrderItem {
  id: string
  quantity: number
  note?: string
  price: number
  discount?: number
  createdAt: number
  modifiedAt: number
}

export interface NotificationMessage {
  id: string
  seen: boolean
  title: string
  content: string
  type: string
  createdAt: number
}
//#endregion

//#region Extended entities
export interface CategoryExtended extends Category {
  avatar: Media
}

export interface ProductExtended extends Product {
  categories: Category[]
  media: Media[]
  stocks: StockExtended[]
}

export interface CustomerExtended extends Customer {
  media: Media[]
  addresses: Address[]
  primaryAddress: Address
}

export interface FeedbackExtended extends Feedback {
  product: Product
  customer: CustomerExtended
}

export interface StockExtended extends Stock {
  address: Address
}

export interface OrderExtended extends Order {
  orderItems: OrderItemExtended[]
  address: Address
}

export interface OrderItemExtended extends OrderItem {
  product: ProductExtended
}
//#endregion

//#region Aggregated
export interface FeedbackStat {
  productId: string
  total: number
  averageStar: number
}
//#endregion
