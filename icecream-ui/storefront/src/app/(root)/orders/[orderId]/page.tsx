import { ChevronLeft } from 'lucide-react'
import { NextPage } from 'next'
import Link from 'next/link'
import { notFound, unauthorized } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { NotFoundError, UnauthorizedError } from '@/exceptions'
import { ROUTES } from '@/lib/constants'
import { OrderHelper, SessionHelper } from '@/lib/helpers'
import { OrderExtended, Session } from '@/models'
import { fetchOrderById } from '@/repositories/consul'
import { auth } from '@/repositories/identity'

import { OrderStatusBadge } from '../_components'
import { OrderAddress, OrderItemRow, OrderPriceSummary } from './_components'

type Props = {
  params: Promise<{
    orderId: string
  }>
}

const Page: NextPage<Props> = async ({ params }) => {
  const { orderId } = await params
  const session = await auth()
  const sessionHelper = new SessionHelper(session)
  if (!sessionHelper.isLoggedIn()) {
    unauthorized()
  }
  let resp: OrderExtended | null = null
  try {
    resp = await fetchOrderById(session as unknown as Session, orderId)
  } catch (err) {
    if (err instanceof UnauthorizedError) unauthorized()
    if (err instanceof NotFoundError) notFound()
    throw err
  }
  const helper = new OrderHelper(resp)
  const order = helper.get()
  const placedAt = helper.placedAt

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Button asChild variant="outline">
        <Link href={ROUTES.ORDERS}>
          <ChevronLeft /> Back to Orders
        </Link>
      </Button>

      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-headline font-bold">
          Order <span className="font-code">#{helper.shortId}</span>
        </h1>
        {placedAt && <p className="text-lg text-muted-foreground">Placed on {placedAt}</p>}
        <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm pt-2">
          <StatusItem label="Order" status={order.orderStatus} text={helper.orderStatusText} />
          <StatusItem
            label="Delivery"
            status={order.deliveryStatus}
            text={helper.deliveryStatusText}
          />
          <StatusItem
            label="Payment"
            status={order.paymentStatus}
            text={helper.paymentStatusText}
          />
        </dl>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <Card className="lg:col-span-2 shadow-lg">
          <CardHeader>
            <CardTitle>Items ({helper.itemCount})</CardTitle>
          </CardHeader>
          <CardContent>
            {helper.orderItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">This order has no items.</p>
            ) : (
              <ul className="divide-y">
                {helper.orderItems.map((item) => (
                  <OrderItemRow key={item.id} item={item} />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6 lg:sticky lg:top-24">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderPriceSummary
                deliveryFee={helper.deliveryFee}
                discount={helper.discount}
                total={helper.total}
              />
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Delivery</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt className="text-muted-foreground">Delivery Method</dt>
                <dd className="text-right">{helper.deliveryMethodText || '-'}</dd>
                <dt className="text-muted-foreground">Payment Method</dt>
                <dd className="text-right">{helper.paymentMethodText || '-'}</dd>
              </dl>
              <OrderAddress address={helper.address} />
            </CardContent>
          </Card>

          {helper.note && (
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">Note</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-line">{helper.note}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default Page

type StatusItemProps = {
  label: string
  status?: string
  text: string
}

const StatusItem = ({ label, status, text }: StatusItemProps) => (
  <div className="flex items-center gap-2">
    <dt className="text-muted-foreground">{label}</dt>
    <dd>{text ? <OrderStatusBadge status={status} label={text} /> : '-'}</dd>
  </div>
)
