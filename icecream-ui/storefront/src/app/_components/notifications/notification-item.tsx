'use client'

import { Bell, CreditCard, KeyRound, type LucideIcon, ShoppingBag, Truck } from 'lucide-react'
import { FC } from 'react'

import { BellNotificationType, EBellNotificationType } from '@/lib/constants'
import { NotificationHelper } from '@/lib/helpers'
import { NotificationMessage } from '@/models'

import { ExpandableText } from './expandable-text'
import { OtpCode } from './otp-code'

const ICON_BY_TYPE: Record<string, LucideIcon> = {
  [BellNotificationType[EBellNotificationType.Checkout].name]: ShoppingBag,
  [BellNotificationType[EBellNotificationType.Payment].name]: CreditCard,
  [BellNotificationType[EBellNotificationType.PaymentOtp].name]: KeyRound,
  [BellNotificationType[EBellNotificationType.Delivery].name]: Truck,
}

type Props = {
  message: NotificationMessage
  clamp?: boolean
  showUnread?: boolean
}

export const NotificationItem: FC<Props> = ({ message, clamp = true, showUnread = false }) => {
  const helper = new NotificationHelper(message)
  const Icon = ICON_BY_TYPE[helper.type] ?? Bell
  const unread = showUnread && helper.isUnread

  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
        <Icon className="h-4 w-4 text-primary" aria-hidden />
      </div>
      <div className="flex min-w-0 grow flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground select-text">
            {unread && (
              <span className="h-2 w-2 shrink-0 rounded-full bg-primary">
                <span className="sr-only">Unread</span>
              </span>
            )}
            {helper.title}
          </p>
          <time
            className="shrink-0 whitespace-nowrap text-xs text-muted-foreground"
            dateTime={message.createdAt ? new Date(message.createdAt).toISOString() : undefined}
            suppressHydrationWarning
          >
            {helper.timeText()}
          </time>
        </div>
        {helper.isOtp ? (
          <OtpCode code={helper.content} />
        ) : (
          <ExpandableText text={helper.content} clamp={clamp} />
        )}
      </div>
    </div>
  )
}
