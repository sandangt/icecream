'use client'

import { FC, useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = {
  text: string
  clamp?: boolean
}

export const ExpandableText: FC<Props> = ({ text, clamp = true }) => {
  const textRef = useRef<HTMLParagraphElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflowing, setOverflowing] = useState(false)

  useEffect(() => {
    const element = textRef.current
    if (!clamp || expanded || !element) return
    const measure = () => setOverflowing(element.scrollHeight > element.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [clamp, expanded, text])

  const isClamped = clamp && !expanded

  return (
    <div className="flex flex-col items-start gap-1">
      <p
        ref={textRef}
        className={cn(
          'text-sm text-foreground/80 whitespace-pre-line break-words select-text',
          isClamped && 'line-clamp-2',
        )}
      >
        {text}
      </p>
      {clamp && overflowing && (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto p-0 text-xs text-foreground underline decoration-primary"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Show less' : 'Show more'}
        </Button>
      )}
    </div>
  )
}
