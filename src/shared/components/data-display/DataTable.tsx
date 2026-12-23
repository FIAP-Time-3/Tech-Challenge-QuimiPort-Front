import type { ReactNode } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/shared/components/ui/table';
import { Inbox, RotateCcw, SearchX } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

export interface DataTableColumn<Row> {
  key: string;
  header: string;
  render: (row: Row) => ReactNode;
  className?: string;
}

export interface DataTableProps<Row> {
  title: string;
  description?: string;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string | number;
  emptyMessage?: string;
  filteredEmptyMessage?: string;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  clearFiltersLabel?: string;
  emptyAction?: ReactNode;
  toolbar?: ReactNode;
  footer?: ReactNode;
  minWidth?: string;
}

function DataTable<Row>({
  title,
  description,
  columns,
  rows,
  getRowKey,
  emptyMessage = 'Ainda não há registros cadastrados.',
  filteredEmptyMessage = 'Nenhum resultado encontrado para os filtros aplicados.',
  hasActiveFilters,
  onClearFilters,
  clearFiltersLabel = 'Limpar filtros',
  emptyAction,
  toolbar,
  footer,
  minWidth = '760px',
}: DataTableProps<Row>) {
  const isFilteredEmpty = hasActiveFilters ?? Boolean(onClearFilters);
  const resolvedEmptyMessage = isFilteredEmpty
    ? filteredEmptyMessage
    : emptyMessage;
  return (
    <Card className="min-w-0 gap-0 py-0">
      <CardHeader className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <CardTitle>{title}</CardTitle>
          {description && (
            <CardDescription className="mt-1">{description}</CardDescription>
          )}
        </div>
        {toolbar}
      </CardHeader>
      <CardContent className="min-w-0 p-0">
        <div className="w-full min-w-0 overflow-x-auto">
          <Table className="w-full text-left text-sm" style={{ minWidth }}>
            <TableHeader>
              <TableRow className="bg-muted/40 text-xs text-muted-foreground">
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={`px-4 py-3.5 font-medium first:pl-5 last:pr-5 ${column.className ?? ''}`}
                  >
                    {column.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            {rows.length > 0 && (
              <TableBody className="divide-y divide-border">
                {rows.map((row) => (
                  <TableRow
                    key={getRowKey(row)}
                    className="transition-colors hover:bg-muted/30"
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={`p-4 first:pl-5 last:pr-5 ${column.className ?? ''}`}
                      >
                        {column.render(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            )}
          </Table>
        </div>
        {rows.length === 0 && (
          <div
            role="status"
            className="flex flex-col items-center justify-center gap-3 px-5 py-10 text-center"
          >
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground"
            >
              {isFilteredEmpty ? (
                <SearchX className="size-5" />
              ) : (
                <Inbox className="size-5" />
              )}
            </span>
            <p className="max-w-md text-sm text-muted-foreground">
              {resolvedEmptyMessage}
            </p>
            {isFilteredEmpty && onClearFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClearFilters}
              >
                <RotateCcw aria-hidden="true" />
                {clearFiltersLabel}
              </Button>
            )}
            {!isFilteredEmpty && emptyAction}
          </div>
        )}
        {footer && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3.5 text-xs text-muted-foreground">
            {footer}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default DataTable;
