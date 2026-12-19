import {
  BadRequestError,
  ForbiddenError,
  InternalServerError,
  UnauthorizedError,
} from '@/exceptions'
import {
  ALRIGHT_STATUSES,
  API_PATHS,
  BellNotificationType,
  EBellNotificationType,
  HttpStatusCode,
} from '@/lib/constants'
import { ECHO_URL } from '@/lib/env'
import { api } from '@/lib/rest-client'
import { generateUrl } from '@/lib/utils'
import { NotificationMessage, Session } from '@/models'

const USE_MOCK_NOTIFICATIONS = false

export const fetchNewMessages = async (session: Session): Promise<NotificationMessage[]> => {
  const url = generateUrl(ECHO_URL, [API_PATHS.BELL_NOTIFICATION_NEW_MESSAGES])
  try {
    return await api.get<NotificationMessage[]>(url, session)
  } catch {
    return []
  }
}

export const fetchAllMessages = async (session: Session): Promise<NotificationMessage[]> => {
  const url = generateUrl(ECHO_URL, [API_PATHS.BELL_NOTIFICATION_ALL])
  try {
    return await api.get<NotificationMessage[]>(url, session)
  } catch {
    return []
  }
}

export const requestSetMessagesSeen = async (session: Session, payload: string[]) => {
  const url = generateUrl(ECHO_URL, [API_PATHS.BELL_NOTIFICATION_SEEN_MESSAGES])
  const { accessToken } = session
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    method: 'POST',
    body: !!payload ? JSON.stringify(payload) : null,
  })
  if (!ALRIGHT_STATUSES.has(response.status)) {
    switch (response.status) {
      case HttpStatusCode.BadRequest:
        throw new BadRequestError()
      case HttpStatusCode.Unauthorized:
        throw new UnauthorizedError()
      case HttpStatusCode.Forbidden:
        throw new ForbiddenError()
      default:
        throw new InternalServerError()
    }
  }
}

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const MOCK_MESSAGE_COUNT = 30
const MOCK_UNREAD_COUNT = 12

type MockTemplate = {
  type: string
  title: string
  content: (index: number) => string
}

const typeName = (type: EBellNotificationType) => BellNotificationType[type].name

const MOCK_TEMPLATES: MockTemplate[] = [
  {
    type: typeName(EBellNotificationType.PaymentOtp),
    title: 'Payment OTP',
    content: (index) => String(100000 + ((index * 7919) % 900000)).padStart(6, '0'),
  },
  {
    type: typeName(EBellNotificationType.Payment),
    title: 'Payment completed',
    content: (index) => `You paid $${(12.5 + index * 3.25).toFixed(2)} for this order.`,
  },
  {
    type: typeName(EBellNotificationType.Checkout),
    title: 'Order placed',
    content: (index) =>
      `Thanks for your order #MOCK${String(index).padStart(4, '0')}! We have received it and ` +
      'will start preparing your ice cream right away. You will get another notification as ' +
      'soon as it leaves our kitchen, and you can follow its progress on the Orders page at ' +
      'any time.',
  },
  {
    type: typeName(EBellNotificationType.Delivery),
    title: 'Out for delivery',
    content: () => 'Your order is on its way and should arrive within the next hour.',
  },
  {
    type: typeName(EBellNotificationType.Delivery),
    title: 'Delivered',
    content: () =>
      'Your order has been delivered. Keep it in the freezer if you are not enjoying it right ' +
      'away, and let us know how you liked it by leaving a review on the product page.',
  },
]

// Ages grow from minutes (newest) to weeks (oldest), so both time formats appear.
const mockAge = (index: number): number => {
  if (index < 4) return (index * 17 + 2) * MINUTE
  if (index < 8) return (index * 2 + 1) * HOUR
  return (index - 6) * DAY + (index % 5) * HOUR
}

const buildMockMessages = (now: number): NotificationMessage[] =>
  Array.from({ length: MOCK_MESSAGE_COUNT }, (_, index) => {
    const template = MOCK_TEMPLATES[index % MOCK_TEMPLATES.length]
    return {
      id: `mock-notification-${index + 1}`,
      seen: index >= MOCK_UNREAD_COUNT,
      title: template.title,
      content: template.content(index),
      type: template.type,
      createdAt: now - mockAge(index),
    }
  })
//#endregion
