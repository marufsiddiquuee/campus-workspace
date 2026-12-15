import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button.jsx'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <div className="max-w-md text-center animate-rise">
        <p className="font-mono text-sm tracking-[0.2em] text-accent uppercase">Error 404</p>
        <h1 className="mt-3 text-5xl font-semibold">This card is missing.</h1>
        <p className="mt-3 text-muted-foreground">The page you are looking for does not exist or has moved.</p>
        <Button asChild className="mt-8">
          <Link to="/">Back to the home page</Link>
        </Button>
      </div>
    </div>
  )
}
