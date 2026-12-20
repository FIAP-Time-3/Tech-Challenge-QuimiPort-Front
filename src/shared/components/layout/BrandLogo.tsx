import Image from 'next/image';
import { cn } from '@/shared/lib/utils';

const logos = {
  horizontal: {
    src: '/logo-horizontal.png',
    width: 900,
    height: 308,
  },
  vertical: {
    src: '/logo-vertical.png',
    width: 700,
    height: 593,
  },
  isolado: {
    src: '/logo-isolado.png',
    width: 512,
    height: 535,
  },
} as const;

interface BrandLogoProps {
  variant?: keyof typeof logos;
  className?: string;
  priority?: boolean;
}

/**
 * Logo do QuimiPort. O arquivo tem fundo transparente e texto escuro, então no
 * tema escuro ele ganha uma base clara para continuar legível.
 */
export function BrandLogo({
  variant = 'horizontal',
  className,
  priority = false,
}: BrandLogoProps) {
  const logo = logos[variant];

  return (
    <Image
      src={logo.src}
      width={logo.width}
      height={logo.height}
      alt="QuimiPort - Gestão de cargas químicas"
      priority={priority}
      className={cn(
        'h-auto w-auto object-contain dark:rounded-lg dark:bg-white dark:p-1',
        className,
      )}
    />
  );
}
