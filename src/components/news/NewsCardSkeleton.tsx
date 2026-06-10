import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'

export function FeaturedCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-2xl border border-border/50 shadow-sm">
      <div className="flex flex-col sm:flex-row">
        <Skeleton className="aspect-video sm:aspect-auto sm:w-[55%] sm:min-h-[260px] rounded-none" />
        <div className="p-6 space-y-4 flex-1">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-7 w-full" />
          <Skeleton className="h-7 w-5/6" />
          <div className="space-y-2 pt-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
          <Skeleton className="h-4 w-28 mt-2" />
        </div>
      </div>
    </Card>
  )
}

export function NewsCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-2xl border border-border/50 shadow-sm">
      <Skeleton className="aspect-video w-full rounded-none" />
      <CardContent className="p-4 space-y-2.5">
        <Skeleton className="h-3.5 w-14" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-3/4" />
      </CardContent>
    </Card>
  )
}
