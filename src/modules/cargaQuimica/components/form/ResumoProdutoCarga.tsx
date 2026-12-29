import { descricaoClasseRisco } from '@/modules/cargaQuimica/models/classesRisco';

interface ResumoProdutoCargaProps {
  classeRisco: number;
}

// Aparece depois de escolher o produto: mostra a classe de risco ONU herdada
const ResumoProdutoCarga = ({ classeRisco }: ResumoProdutoCargaProps) => {
  const descricao = descricaoClasseRisco[classeRisco];

  return (
    <div className="flex items-center gap-3.5 rounded-lg bg-muted py-3 pr-3.5 pl-3">
      <div className="relative size-11 shrink-0 text-foreground">
        <svg
          viewBox="0 0 44 44"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <polygon
            points="22,2 42,22 22,42 2,22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-base font-medium">
          {classeRisco}
        </span>
      </div>

      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-sm font-medium text-foreground">
          Classe {classeRisco}
          {descricao && `: ${descricao}`}
        </p>
        <p className="text-xs text-muted-foreground">
          A carga herda a classe de risco do produto selecionado.
        </p>
      </div>
    </div>
  );
};

export default ResumoProdutoCarga;
