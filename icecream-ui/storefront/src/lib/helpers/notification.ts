import { format, formatDistanceToNow } from 'date-fns'

import { NotFoundError } from '@/exceptions'
import { BellNotificationType, DATETIME_FORMATS, EBellNotificationType } from '@/lib/constants'
import { NotificationMessage } from '@/models'

const RELATIVE_TIME_WINDOW_MS = 24 * 60 * 60 * 1000

export class NotificationHelper {
  private readonly __message: NotificationMessage | undefined | null

  constructor(message: NotificationMessage | undefined | null) {
    this.__message = message
  }

  isEmpty(): boolean {
    return !this.__message
  }

  get(): NotificationMessage {
    if (!this.__message) {
      throw new NotFoundError()
    }
    return this.__message
  }

  orElseNull(): NotificationMessage | null {
    return this.__message ?? null
  }

  get type(): string {
    return this.__message?.type ?? ''
  }

  get isOtp(): boolean {
    return this.type === BellNotificationType[EBellNotificationType.PaymentOtp].name
  }

  get title(): string {
    return this.__message?.title ?? ''
  }

  get content(): string {
    return this.__message?.content ?? ''
  }

  get isUnread(): boolean {
    return this.__message?.seen === false
  }

  timeText(now: number = Date.now()): string {
    const createdAt = this.__message?.createdAt
    if (createdAt === undefined || createdAt === null) return ''
    if (now - createdAt < RELATIVE_TIME_WINDOW_MS) {
      return formatDistanceToNow(createdAt, { addSuffix: true })
    }
    return format(createdAt, DATETIME_FORMATS.DATE_TEXT_SHORT)
  }
}
