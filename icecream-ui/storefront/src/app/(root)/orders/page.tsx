import { unauthorized } from 'next/navigation'

import { SessionHelper } from '@/lib/helpers'
import { Session } from '@/models'
import { fetchOrders } from '@/repositories/consul'
import { auth } from '@/repositories/identity'

import { OrderTabs } from './_components'

const Page = async () => {
  const session = await auth()
  const sessionHelper = new SessionHelper(session)
  if (!sessionHelper.isLoggedIn()) {
    unauthorized()
  }
  const orders = await fetchOrders(session as unknown as Session)

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-headline font-bold text-foreground mb-2">My Orders</h1>
        <p className="text-lg text-muted-foreground">
          Track your orders and check their payment status.
        </p>
      </div>
      <OrderTabs orders={orders} />
    </div>
  )
}

export default Page
