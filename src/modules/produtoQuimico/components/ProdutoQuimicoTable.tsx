'use client';

import { statusStyles } from '@/shared/components/feedback/statusStyles';
import Link from 'next/link';
import { Eye, Pencil, Search, Trash2 } from 'lucide-react';
import type { ProdutoQuimico } from '@/modules/produtoQuimico/models/produtoQuimico';
import DataTable, {
  type DataTableColumn,
} from '@/shared/components/data-display/DataTable';
import ConfirmButton from '@/shared/components/feedback/ConfirmButton';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { NativeSelect } from '@/shared/components/ui/native-select';

interface ProdutoQuimicoTableProps {
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  canManage: boolean;
  products: ProdutoQuimico[];
  totalProducts: number;
  search: string;
  onSearchChange: (value: string) => void;
  onDelete: (product: ProdutoQuimico) => Promise<void>;
}

type ProdutoComNumeroONU = ProdutoQuimico & { numeroONU?: string | null };

function obterNumeroONU(produto: ProdutoQuimico): string {
  return (produto as ProdutoComNumeroONU).numeroONU ?? '';
}

function ProdutoQuimicoTable({
  canManage,
  statusFilter,
  onStatusFilterChange,
  products,
  totalProducts,
  search,
  onSearchChange,
  onDelete,
}: ProdutoQuimicoTableProps) {
  const normalizedSearch = search.trim().toLocaleLowerCase('pt-BR');
  const hasActiveFilters =
    normalizedSearch.length > 0 || statusFilter !== 'all';

  const visibleProducts = products.filter((product) => {
    const matchesStatus =
      statusFilter === 'all' || product.status === (statusFilter === 'active');
    const searchableText = [
      product.nome,
      product.descricao,
      obterNumeroONU(product),
      product.classeRisco,
    ]
      .join(' ')
      .toLocaleLowerCase('pt-BR');
    return matchesStatus && searchableText.includes(normalizedSearch);
  });

  function handleClearFilters() {
    onSearchChange('');
    onStatusFilterChange('all');
  }

  const columns: DataTableColumn<ProdutoQuimico>[] = [
    {
      key: 'nome',
      header: 'Produto',
      render: (product) => (
        <div>
          <Link
            href={`/produtos/${product.id}`}
            className="block font-medium text-primary hover:underline"
          >
            {product.nome}
          </Link>
          {product.descricao && (
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {product.descricao}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'numeroONU',
      header: 'Número ONU',
      className: 'whitespace-nowrap',
      render: (product) => obterNumeroONU(product),
    },
    {
      key: 'classeRisco',
      header: 'Classe de risco ONU',
      render: (product) => `Classe ${product.classeRisco}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (product) => (
        <Badge
          variant="outline"
          className={
            product.status ? statusStyles.success : statusStyles.neutral
          }
        >
          <span
            className="size-1.5 rounded-full bg-current"
            aria-hidden="true"
          />
          {product.status ? 'Ativo' : 'Inativo'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Ações',
      className: 'text-right',
      render: (product) => (
        <div className="flex justify-end gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            aria-label={`Visualizar ${product.nome}`}
          >
            <Link href={`/produtos/${product.id}`}>
              <Eye aria-hidden="true" />
            </Link>
          </Button>
          {canManage && (
            <>
              <Button
                asChild
                variant="ghost"
                size="icon-sm"
                aria-label={`Editar ${product.nome}`}
              >
                <Link href={`/produtos/${product.id}/editar`}>
                  <Pencil aria-hidden="true" />
                </Link>
              </Button>
              <ConfirmButton
                variant="ghost"
                size="icon-sm"
                aria-label={`Excluir ${product.nome}`}
                message={`Excluir “${product.nome}” do catálogo? Esta ação não pode ser desfeita.`}
                onConfirm={() => onDelete(product)}
              >
                <Trash2 className="text-destructive" aria-hidden="true" />
              </ConfirmButton>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      title="Produtos cadastrados"
      description="Consulte e gerencie os produtos químicos do terminal."
      rows={visibleProducts}
      columns={columns}
      getRowKey={(product) => product.id}
      minWidth="800px"
      emptyMessage="Nenhum produto cadastrado."
      filteredEmptyMessage="Nenhum produto corresponde aos filtros selecionados."
      hasActiveFilters={hasActiveFilters}
      onClearFilters={handleClearFilters}
      toolbar={
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative sm:w-72">
            <Search
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Buscar produtos"
              placeholder="Buscar por nome, ONU ou classe..."
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className="h-9 bg-background pl-9"
            />
          </div>
          <NativeSelect
            aria-label="Filtrar por status"
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value)}
            className="bg-background"
          >
            <option value="all">Todos os status</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
          </NativeSelect>
        </div>
      }
      footer={
        <span>
          Exibindo {visibleProducts.length} de {totalProducts} produtos
        </span>
      }
    />
  );
}

export default ProdutoQuimicoTable;
