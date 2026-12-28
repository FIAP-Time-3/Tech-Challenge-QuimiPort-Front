import { Button } from '@/shared/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface BackButtonProps {
  href: string;
}

const BackButton = ({ href }: BackButtonProps) => {
  return (
    <Button asChild variant="outline">
      <Link href={href}>
        <ArrowLeft aria-hidden="true" />
        Voltar
      </Link>
    </Button>
  );
};

export default BackButton;
