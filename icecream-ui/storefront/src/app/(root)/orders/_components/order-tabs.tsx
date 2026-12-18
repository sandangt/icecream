import { FC } from 'react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EPaymentStatus, PaymentStatus } from '@/lib/constants'
import { OrderExtended } from '@/models'

import { EmptyOrders } from './empty-orders'
import { OrderCard } from './order-card'

type Props = {
  orders: OrderExtended[]
}

type TabConfig = {
  value: string
  label: string
  orders: OrderExtended[]
  showCheckout: boolean
}

type OrdersByPaymentStatus = {
  pending: OrderExtended[]
  completed: OrderExtended[]
  cancelled: OrderExtended[]
}

const groupOrdersByPaymentStatus = (orders: OrderExtended[]): OrdersByPaymentStatus => {
  const result: OrdersByPaymentStatus = { pending: [], completed: [], cancelled: [] }
  for (const order of orders ?? []) {
    switch (order.paymentStatus) {
      case PaymentStatus[EPaymentStatus.Pending].name:
        result.pending.push(order)
        break
      case PaymentStatus[EPaymentStatus.Completed].name:
        result.completed.push(order)
        break
      case PaymentStatus[EPaymentStatus.Cancelled].name:
        result.cancelled.push(order)
        break
    }
  }
  return result
}

export const OrderTabs: FC<Props> = ({ orders }) => {
  const { pending, completed, cancelled } = groupOrdersByPaymentStatus(orders)
  const tabs: TabConfig[] = [
    {
      value: PaymentStatus[EPaymentStatus.Pending].name,
      label: PaymentStatus[EPaymentStatus.Pending].formalText,
      orders: pending,
      showCheckout: true,
    },
    {
      value: PaymentStatus[EPaymentStatus.Completed].name,
      label: PaymentStatus[EPaymentStatus.Completed].formalText,
      orders: completed,
      showCheckout: false,
    },
  ]
  if (cancelled.length > 0) {
    tabs.push({
      value: PaymentStatus[EPaymentStatus.Cancelled].name,
      label: PaymentStatus[EPaymentStatus.Cancelled].formalText,
      orders: cancelled,
      showCheckout: false,
    })
  }

  return (
    <Tabs defaultValue={tabs[0].value} className="w-full">
      <TabsList className="w-full sm:w-auto">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="grow sm:grow-0">
            {tab.label} ({tab.orders.length})
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="mt-6">
          {tab.orders.length === 0 ? (
            <EmptyOrders label={tab.label} />
          ) : (
            <div className="flex flex-col gap-4">
              {tab.orders.map((order) => (
                <OrderCard key={order.id} order={order} showCheckout={tab.showCheckout} />
              ))}
            </div>
          )}
        </TabsContent>
      ))}
    </Tabs>
  )
}
