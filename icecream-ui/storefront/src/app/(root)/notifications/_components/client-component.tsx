'use client'

import { BellOff } from 'lucide-react'
import Link from 'next/link'
import { FC, useState } from 'react'

import { NotificationItem } from '@/app/_components/notifications'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ROUTES } from '@/lib/constants'
import { NotificationMessage } from '@/models'

const PAGE_SIZE = 20

type Props = {
  messages: NotificationMessage[]
}

export const NotificationsPage: FC<Props> = ({ messages }) => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  if (messages.length === 0) {
    return <EmptyNotifications />
  }

  const visibleMessages = messages.slice(0, visibleCount)
  const hasMore = visibleCount < messages.length

  return (
    <div className="flex flex-col items-center gap-6">
      <Card className="w-full shadow-lg">
        <CardContent className="p-0">
          <ul className="divide-y">
            {visibleMessages.map((message) => (
              <li key={message.id} className="p-4 sm:p-6">
                <NotificationItem message={message} clamp={false} showUnread />
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      {hasMore && (
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
        >
          Load More
        </Button>
      )}
    </div>
  )
}

const EmptyNotifications = () => (
  <div className="text-center py-20 border border-dashed rounded-lg">
    <BellOff className="mx-auto h-24 w-24 text-muted-foreground mb-6" />
    <h2 className="text-3xl font-headline font-semibold mb-2">No Notifications Yet</h2>
    <p className="text-muted-foreground mb-8">Order updates and payment codes will show up here.</p>
    <Button asChild size="lg">
      <Link href={ROUTES.PRODUCTS}>Start Shopping</Link>
    </Button>
  </div>
)
