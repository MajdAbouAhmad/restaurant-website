import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { buttonStyles, type ButtonSize, type ButtonVariant } from './Button';

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  className,
  icon,
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
