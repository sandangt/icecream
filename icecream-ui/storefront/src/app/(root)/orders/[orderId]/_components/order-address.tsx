import { FC } from 'react'

import { Address } from '@/models'

type Props = {
  address: Address | null
}

export const OrderAddress: FC<Props> = ({ address }) => {
  if (!address) {
    return <p className="text-sm text-muted-foreground">No delivery address on this order.</p>
  }
  const cityLine = [address.district, address.city, address.stateOrProvince, address.zipCode]
    .filter(Boolean)
    .join(', ')
  return (
    <address className="not-italic text-sm flex flex-col gap-1">
      <span className="font-medium">{address.contactName}</span>
      {address.phone && <span className="text-muted-foreground">{address.phone}</span>}
      <span>{[address.addressLine1, address.addressLine2].filter(Boolean).join(', ')}</span>
      {cityLine && <span>{cityLine}</span>}
      {address.country && <span>{address.country}</span>}
    </address>
  )
}
