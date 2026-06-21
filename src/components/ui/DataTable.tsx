import React from "react";

export interface DataTableColumn<T> {
  header: string;
  accessor: keyof T | ((row: T, index: number) => React.ReactNode);
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  data,
  onRowClick,
  emptyMessage = "No records found"
}: DataTableProps<T>) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full border-collapse text-left text-sm text-card-foreground">
        <thead className="bg-muted/50 border-b border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} className={`px-6 py-3 font-semibold ${col.className || ""}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              onClick={() => onRowClick?.(row)}
              className={`transition-colors hover:bg-muted/40 ${
                onRowClick ? "cursor-pointer" : ""
              }`}
            >
              {columns.map((col, colIdx) => {
                const cellContent =
                  typeof col.accessor === "function"
                    ? col.accessor(row, rowIdx)
                    : (row[col.accessor] as React.ReactNode);

                return (
                  <td key={colIdx} className={`px-6 py-4 truncate max-w-[240px] ${col.className || ""}`}>
                    {cellContent}
                  </td>
                );
              })}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-6 py-8 text-center text-muted-foreground">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
export default DataTable;
