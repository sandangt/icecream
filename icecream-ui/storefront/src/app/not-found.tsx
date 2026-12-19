import { FileQuestion, Home } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ROUTES } from '@/lib/constants'

const Page = () => (
  <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-4">
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="items-center">
        <FileQuestion className="h-20 w-20 text-primary mb-7.5" />
        <CardTitle className="text-4xl font-headline font-bold text-primary">
          404 - Page Not Found
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <CardDescription className="text-lg text-foreground/80">
          Sorry, the page you are looking for does not exist or may have been moved.
        </CardDescription>
        <Button asChild size="lg" className="w-full">
          <Link href={ROUTES.HOME}>
            <Home /> Go Back to Homepage
          </Link>
        </Button>
      </CardContent>
    </Card>
  </div>
)

export default Page
