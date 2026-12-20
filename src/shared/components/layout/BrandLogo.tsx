import Image from 'next/image';
import { cn } from '@/shared/lib/utils';

const logos = {
  horizontal: {
    src: '/logo-horizontal.png',
    srcClaro: '/logo-horizontal-claro.png',
    width: 900,
    height: 308,
  },
  vertical: {
    src: '/logo-vertical.png',
    srcClaro: '/logo-vertical-claro.png',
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
  /** `claro` usa a versão com texto branco, para fundos escuros ou coloridos. */
  tone?: 'padrao' | 'claro';
  className?: string;
  priority?: boolean;
}

/**
 * Logo do QuimiPort. O arquivo tem fundo transparente e texto escuro, então no
 * tema escuro ele ganha uma base clara para continuar legível.
 */
export function BrandLogo({
  variant = 'horizontal',
  tone = 'padrao',
  className,
  priority = false,
}: BrandLogoProps) {
  const logo = logos[variant];
  const claro = tone === 'claro' && 'srcClaro' in logo;

  return (
    <Image
      src={claro && 'srcClaro' in logo ? logo.srcClaro : logo.src}
      width={logo.width}
      height={logo.height}
      alt="QuimiPort - Gestão de cargas químicas"
      priority={priority}
      className={cn(
        'h-auto w-auto object-contain',
        !claro && 'dark:rounded-lg dark:bg-white dark:p-1',
        className,
      )}
    />
  );
}
