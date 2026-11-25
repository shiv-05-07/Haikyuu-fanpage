import 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'liquid-glass': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { backdrop?: string }, HTMLElement>;
    }
  }
}

declare module 'react' {
  interface HTMLAttributes<T> {
    glass?: string | boolean;
  }
}
