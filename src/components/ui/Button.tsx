import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  primary?: boolean;
  children: ReactNode;
}

export function Button({
  primary = false,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const classes = ['btn', primary ? 'primary' : '', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
