import { Link } from 'react-router';
import { Compass, UtensilsCrossed } from 'lucide-react';
import { LinkButton } from '@/components/ui/LinkButton';
import { usePageMeta } from '@/hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta('Page not found', 'That page is not on the menu.', { noindex: true });

  return (
    <div className="bg-cream px-5 pb-24 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow text-olive">404</p>
        <h1 className="mt-4 font-display text-[clamp(3.4rem,9vw,8rem)] leading-[.82] tracking-[-.05em]">
          Not on the <span className="italic text-olive">menu.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-moss">
          The page you were looking for has been eaten, moved, or never existed. The kitchen is
          still open, though.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <LinkButton to="/menu" icon={<UtensilsCrossed aria-hidden="true" className="size-4" />}>
            Browse the menu
          </LinkButton>
          <LinkButton to="/" variant="outline" icon={<Compass aria-hidden="true" className="size-4" />}>
            Back home
          </LinkButton>
        </div>
        <p className="mt-10 text-xs text-moss">
          Looking for your account?{' '}
          <Link to="/account" className="underline underline-offset-2">
            Sign in
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
