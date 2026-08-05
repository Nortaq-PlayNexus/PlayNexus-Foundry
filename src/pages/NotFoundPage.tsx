import { Link } from 'react-router-dom';
import { Hammer } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-gradient shadow-md">
        <Hammer className="h-7 w-7 text-white" />
      </div>
      <h1 className="font-display text-4xl font-bold">404</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        The page you're looking for isn't part of the PlayNexus Foundry workspace.
      </p>
      <Link to="/">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  );
}
