'use client'

import { Bell } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useTabNotiCount, useNotification } from '@/hooks'
import { ROUTES } from '@/lib/constants'
import { NotificationMessage } from '@/models'

import { NotificationItem } from '../notifications'

const PANEL_MESSAGE_LIMIT = 5
export const sortNewestFirst = (messages: NotificationMessage[]): NotificationMessage[] =>
  [...(messages ?? [])].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))

export const BellNotification = () => {
  const { isUnnoticed, getNewMessageNum, getNewMessages, seen } = useNotification()
  const [open, setOpen] = useState(false)
  const newMessageNum = getNewMessageNum() ?? 0
  const badgeCount = isUnnoticed() && newMessageNum > 0 ? newMessageNum : 0
  const messages = sortNewestFirst(getNewMessages()).slice(0, PANEL_MESSAGE_LIMIT)

  useTabNotiCount(badgeCount)

  const handleOpenChange = (value: boolean) => {
    setOpen(value)
    if (value) {
      seen()
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange} on>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
          <Bell className="text-foreground" />
          {badgeCount > 0 ? (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 px-1.5 h-5 min-w-[20px] flex items-center justify-center text-xs"
            >
              {badgeCount}
            </Badge>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-baseline justify-between px-4 py-3 border-b">
          <h2 className="font-headline font-semibold">Notifications</h2>
          {newMessageNum > 0 && (
            <span className="text-sm text-muted-foreground">{newMessageNum} new</span>
          )}
        </div>
        {messages.length > 0 ? (
          <ul className="max-h-[400px] overflow-y-auto p-2 flex flex-col gap-1">
            {messages.map((message) => (
              <li key={message.id} className="rounded-md p-2 hover:bg-secondary transition-colors">
                <NotificationItem message={message} clamp />
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-4 text-center text-muted-foreground">
            You have no new notifications.
          </div>
        )}
        <div className="border-t p-2">
          <Button variant="ghost" className="w-full" asChild>
            <Link href={ROUTES.NOTIFICATIONS} onClick={() => setOpen(false)}>
              View All Notifications
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
