import { PackageOpen } from 'lucide-react'
import Link from 'next/link'
import { FC } from 'react'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/lib/constants'

type Props = {
  label: string
}

export const EmptyOrders: FC<Props> = ({ label }) => (
  <div className="text-center py-12 border border-dashed rounded-lg">
    <PackageOpen className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
    <h2 className="text-xl font-headline font-semibold mb-2">No {label} Orders</h2>
    <p className="text-sm text-muted-foreground mb-6">
      Orders you place will show up here once they reach this status.
    </p>
    <Button asChild>
      <Link href={ROUTES.PRODUCTS}>Browse Products</Link>
    </Button>
  </div>
)
