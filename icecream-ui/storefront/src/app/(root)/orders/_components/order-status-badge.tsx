import { FC } from 'react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

type Tone = 'progress' | 'done' | 'failed' | 'unknown'

const TONE_BY_STATUS: Record<string, Tone> = {
  PENDING: 'progress',
  ACCEPTED: 'progress',
  PROCESSING: 'progress',
  PREPARING: 'progress',
  DELIVERING: 'progress',
  COMPLETED: 'done',
  DELIVERED: 'done',
  CANCELLED: 'failed',
  REJECTED: 'failed',
  REFUND: 'failed',
}

const CLASS_BY_TONE: Record<Tone, string> = {
  progress: 'border-transparent bg-primary text-primary-foreground hover:bg-primary',
  done: 'border-transparent bg-success text-success-foreground hover:bg-success',
  failed: 'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive',
  unknown: 'bg-background text-foreground',
}

type Props = {
  status?: string
  label: string
  className?: string
}

export const OrderStatusBadge: FC<Props> = ({ status, label, className }) => {
  if (!label) return null
  const tone = TONE_BY_STATUS[status ?? ''] ?? 'unknown'
  return <Badge className={cn(CLASS_BY_TONE[tone], className)}>{label}</Badge>
}
