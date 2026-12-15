import { cn } from '@/lib/utils.js'

function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card text-card-foreground shadow-[0_1px_0_rgba(29,38,48,0.04),0_12px_28px_-18px_rgba(29,38,48,0.35)]',
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1.5 p-6 pb-3', className)} {...props} />
}

function CardTitle({ className, ...props }) {
  return <h3 className={cn('font-display text-xl leading-tight font-semibold', className)} {...props} />
}

function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />
}

function CardContent({ className, ...props }) {
  return <div className={cn('p-6 pt-3', className)} {...props} />
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent }
