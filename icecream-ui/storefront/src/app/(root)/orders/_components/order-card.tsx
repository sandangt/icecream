'use client'

import { ChevronRight, CreditCard } from 'lucide-react'
import Link from 'next/link'
import { FC } from 'react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ROUTES } from '@/lib/constants'
import { OrderHelper } from '@/lib/helpers'
import { OrderExtended } from '@/models'

import { OrderStatusBadge } from './order-status-badge'

type Props = {
  order: OrderExtended
  showCheckout?: boolean
}

export const OrderCard: FC<Props> = ({ order, showCheckout = false }) => {
  const helper = new OrderHelper(order)
  const placedAt = helper.placedAt
  const paymentUrl = helper.paymentUrl
  return (
    <Card className="overflow-hidden shadow-xs hover:shadow-lg transition-shadow duration-300">
      <Link
        href={ROUTES.ORDER_DETAILS(helper.id)}
        className="flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors"
      >
        <div className="flex grow flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-code font-semibold">#{helper.shortId}</span>
            <OrderStatusBadge status={order.orderStatus} label={helper.orderStatusText} />
          </div>
          <p className="text-sm text-muted-foreground">
            {placedAt ? `Placed ${placedAt} · ` : ''}
            {helper.itemCountText}
          </p>
        </div>
        <span className="text-xl font-semibold text-primary">{helper.total}</span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
      {showCheckout ? (
        <div className="flex justify-end border-t px-4 py-3">
          <Button
            type="button"
            size="sm"
            disabled={!paymentUrl}
            onClick={() => {
              // oxlint-disable-next-line no-unused-expressions
              paymentUrl ? window.open(paymentUrl, '_blank', 'noopener,noreferrer') : null
            }}
          >
            <CreditCard />
            Checkout
          </Button>
        </div>
      ) : null}
    </Card>
  )
}
