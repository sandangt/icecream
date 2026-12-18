import { format } from 'date-fns'

import { NotFoundError } from '@/exceptions'
import {
  DATETIME_FORMATS,
  DeliveryMethod,
  DeliveryStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  formalTextOf,
} from '@/lib/constants'
import { Address, OrderExtended, OrderItemExtended } from '@/models'

import { formatMoney } from '../utils'

export class OrderHelper {
  private readonly __order: OrderExtended | undefined | null

  constructor(order: OrderExtended | undefined | null) {
    this.__order = order
  }

  isEmpty(): boolean {
    return !this.__order
  }

  get(): OrderExtended {
    if (!this.__order) {
      throw new NotFoundError()
    }
    return this.__order
  }

  orElseNull(): OrderExtended | null {
    return this.__order ?? null
  }

  get id(): string {
    return this.__order?.id ?? ''
  }

  get shortId(): string {
    return this.id.slice(0, 8).toUpperCase()
  }

  get placedAt(): string | null {
    const createdAt = this.__order?.createdAt
    if (createdAt === undefined || createdAt === null) return null
    return format(new Date(createdAt), DATETIME_FORMATS.DATE_TEXT_SHORT)
  }

  get note(): string {
    return this.__order?.note ?? ''
  }

  get orderItems(): OrderItemExtended[] {
    return this.__order?.orderItems ?? []
  }

  get address(): Address | null {
    return this.__order?.address ?? null
  }

  get itemCount(): number {
    return this.orderItems.reduce((sum, item) => sum + (item.quantity ?? 0), 0)
  }

  get itemCountText(): string {
    const count = this.itemCount
    return `${count} ${count === 1 ? 'item' : 'items'}`
  }

  get total(): string {
    return formatMoney(this.__order?.totalPrice)
  }

  get deliveryFee(): string {
    return formatMoney(this.__order?.deliveryFee)
  }

  get discount(): string {
    return formatMoney(this.__order?.discount)
  }

  get orderStatusText(): string {
    return formalTextOf(OrderStatus, this.__order?.orderStatus)
  }

  get paymentStatusText(): string {
    return formalTextOf(PaymentStatus, this.__order?.paymentStatus)
  }

  get deliveryStatusText(): string {
    return formalTextOf(DeliveryStatus, this.__order?.deliveryStatus)
  }

  get deliveryMethodText(): string {
    return formalTextOf(DeliveryMethod, this.__order?.deliveryMethod)
  }

  get paymentMethodText(): string {
    return formalTextOf(PaymentMethod, this.__order?.paymentMethod)
  }

  get paymentUrl(): string | null {
    return this.__order?.paymentUrl ?? null
  }
}
