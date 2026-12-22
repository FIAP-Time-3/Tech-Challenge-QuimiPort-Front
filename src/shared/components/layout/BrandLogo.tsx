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
 * Logo do QuimiPort. O arquivo padrão tem texto escuro; no tema escuro o
 * componente troca sozinho para a versão clara (`srcClaro`). `tone="claro"`
 * força a versão clara em qualquer tema, para fundos coloridos.
 */
export function BrandLogo({
  variant = 'horizontal',
  tone = 'padrao',
  className,
  priority = false,
}: BrandLogoProps) {
  const logo = logos[variant];
  const alt = 'QuimiPort - Gestão de cargas químicas';
  const base = cn('h-auto w-auto object-contain', className);

  if (!('srcClaro' in logo)) {
    return (
      <Image
        src={logo.src}
        width={logo.width}
        height={logo.height}
        alt={alt}
        priority={priority}
        className={base}
      />
    );
  }

  const claro = (
    <Image
      src={logo.srcClaro}
      width={logo.width}
      height={logo.height}
      alt={alt}
      priority={priority}
      className={cn(base, tone === 'padrao' && 'hidden dark:block')}
    />
  );

  if (tone === 'claro') return claro;

  return (
    <>
      <Image
        src={logo.src}
        width={logo.width}
        height={logo.height}
        alt={alt}
        priority={priority}
        className={cn(base, 'dark:hidden')}
      />
      {claro}
    </>
  );
}
