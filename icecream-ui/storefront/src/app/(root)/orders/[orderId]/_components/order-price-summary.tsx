import { FC } from 'react'

import { Separator } from '@/components/ui/separator'

type Props = {
  deliveryFee: string
  discount: string
  total: string
}

export const OrderPriceSummary: FC<Props> = ({ deliveryFee, discount, total }) => (
  <dl className="flex flex-col gap-2 text-sm">
    <div className="flex justify-between">
      <dt className="text-muted-foreground">Delivery Fee</dt>
      <dd>{deliveryFee}</dd>
    </div>
    <div className="flex justify-between">
      <dt className="text-muted-foreground">Discount</dt>
      <dd>{discount}</dd>
    </div>
    <Separator className="my-2" />
    <div className="flex justify-between items-baseline">
      <dt className="font-semibold">Total</dt>
      <dd className="text-xl font-semibold text-primary">{total}</dd>
    </div>
  </dl>
)
