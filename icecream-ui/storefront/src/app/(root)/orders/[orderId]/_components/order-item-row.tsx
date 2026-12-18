import Image from 'next/image'
import Link from 'next/link'
import { FC } from 'react'

import { ROUTES } from '@/lib/constants'
import { ProductHelper } from '@/lib/helpers'
import { formatMoney } from '@/lib/utils'
import { OrderItemExtended } from '@/models'

type Props = {
  item: OrderItemExtended
}

export const OrderItemRow: FC<Props> = ({ item }) => {
  const helper = new ProductHelper(item.product)
  const { quantity, price, discount, note } = item
  const { name, slug, briefDescription } = helper.get()
  const lineTotal = (item.price ?? 0) * (item.quantity ?? 0)
  return (
    <li className="flex items-start gap-4 py-4">
      <Image
        src={helper.avatarUrl}
        alt={name}
        width={100}
        height={100}
        className="rounded-md object-cover aspect-square"
      />
      <div className="flex grow flex-col gap-1 min-w-0">
        {slug ? (
          <Link
            href={ROUTES.PRODUCT_DETAILS(slug)}
            className="font-headline font-semibold hover:text-primary transition-colors"
          >
            {name}
          </Link>
        ) : (
          <span className="font-headline font-semibold">{name}</span>
        )}
        {briefDescription ? (
          <p className="text-sm text-muted-foreground line-clamp-2">{briefDescription}</p>
        ) : null}
        <p className="text-sm text-muted-foreground">
          {formatMoney(price)} × {quantity}
          {discount ? ` · Discount ${formatMoney(discount)}` : ''}
        </p>
        {note ? <p className="text-xs text-muted-foreground">Note: {note}</p> : null}
      </div>
      <span className="shrink-0 text-sm font-semibold">{formatMoney(lineTotal)}</span>
    </li>
  )
}
