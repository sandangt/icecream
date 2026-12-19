import { unauthorized } from 'next/navigation'

import { SessionHelper } from '@/lib/helpers'
import { Session } from '@/models'
import { fetchAllMessages } from '@/repositories/echo'
import { auth } from '@/repositories/identity'

import { NotificationsPage } from './_components'

const Page = async () => {
  const session = await auth()
  const sessionHelper = new SessionHelper(session)
  if (!sessionHelper.isLoggedIn()) {
    unauthorized()
  }
  const messages = await fetchAllMessages(session as unknown as Session)

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-headline font-bold text-foreground mb-2">All Notifications</h1>
      </div>
      <NotificationsPage messages={messages} />
    </div>
  )
}

export default Page
