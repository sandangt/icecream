'use client'

import Image from 'next/image'
import Link from 'next/link'
import { FC } from 'react'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ROUTES } from '@/lib/constants'
import { ProductHelper } from '@/lib/helpers'
import { ProductExtended } from '@/models'

import { AddToCartButton } from './cart'

type Props = {
  data: ProductExtended
}

export const ProductCard: FC<Props> = ({ data }) => {
  const productService = new ProductHelper(data)

  if (productService.isEmpty()) return null
  const { slug, name, description, price } = productService.get()

  return (
    <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
      <Link href={ROUTES.PRODUCT_DETAILS(slug)} className="block">
        <CardHeader className="p-0">
          <div className="aspect-[4/3] relative w-full">
            <Image
              src={productService.avatarUrl}
              alt={name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </CardHeader>
      </Link>
      <CardContent className="p-4 flex-grow">
        <Link href={ROUTES.PRODUCT_DETAILS(slug)}>
          <CardTitle className="text-lg font-headline mb-1 hover:text-primary transition-colors">
            {name}
          </CardTitle>
        </Link>
        <CardDescription className="text-sm text-muted-foreground mb-2 h-10 overflow-hidden">
          {description?.substring(0, 30)}...
        </CardDescription>
        <p className="text-xl font-semibold text-primary">${price.toFixed(2)}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <AddToCartButton product={data} />
      </CardFooter>
    </Card>
  )
}
