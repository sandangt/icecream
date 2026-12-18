'use client'

import { Check, Copy } from 'lucide-react'
import { FC, useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import { Button } from '@/components/ui/button'

const COPIED_FEEDBACK_MS = 2000

type Props = {
  code: string
}

export const OtpCode: FC<Props> = ({ code }) => {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success('Code copied')
    } catch {
      toast.error('Could not copy the code. Please select it and copy it manually.')
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="grow rounded-md bg-muted px-3 py-2 text-center font-code text-2xl font-medium tracking-widest select-all">
          {code}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : 'Copy code'}
        >
          {copied ? <Check className="text-success" /> : <Copy />}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Use this code to confirm your payment.</p>
    </div>
  )
}
