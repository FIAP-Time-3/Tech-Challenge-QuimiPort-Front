import type { ReactNode } from 'react';
import Link from 'next/link';
import { LockKeyhole } from 'lucide-react';
import { BrandLogo } from '@/shared/components/layout/BrandLogo';
import ThemeToggle from '@/shared/components/layout/ThemeToggle';
import { Badge } from '@/shared/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

export default function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(480px,0.95fr)]">
      <section className="relative hidden min-h-svh overflow-hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col lg:items-center lg:justify-center xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-36 size-[500px] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-16 size-[340px] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-1/2 bg-gradient-to-t from-black/10 to-transparent"
        />

        <div className="relative z-10 flex max-w-xl flex-col items-center text-center">
          <Link href="/" aria-label="QuimiPort - página inicial">
            <BrandLogo
              variant="vertical"
              tone="claro"
              className="w-[22rem] xl:w-[28rem]"
              priority
            />
          </Link>
          <h1 className="mt-6 text-3xl leading-[1.15] font-semibold tracking-tight xl:text-4xl">
            Operações mais seguras, do porto ao destino.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-primary-foreground/75">
            Centralize cargas, produtos e conformidade em uma plataforma feita
            para a rotina portuária.
          </p>
        </div>

        <p className="absolute bottom-8 z-10 text-xs text-primary-foreground/60">
          © 2026 QuimiPort · Gestão segura de operações químicas
        </p>
      </section>

      <section className="relative flex min-h-svh flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-8">
          <ThemeToggle />
        </div>
        <div className="mb-8 flex w-full max-w-md justify-center lg:hidden">
          <BrandLogo variant="horizontal" className="w-72" priority />
        </div>

        <Card className="w-full max-w-md gap-0 border-border/80 py-0 shadow-[0_24px_70px_-38px_oklch(0.35_0.06_165/0.28)]">
          <CardHeader className="gap-2 px-6 pt-7 sm:px-8 sm:pt-8">
            <Badge variant="secondary" className="mb-1 w-fit">
              <LockKeyhole aria-hidden="true" />
              Acesso seguro
            </Badge>
            <CardTitle className="text-2xl tracking-tight">{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </CardHeader>
          <CardContent className="px-6 pt-6 pb-7 sm:px-8 sm:pb-8">
            {children}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
