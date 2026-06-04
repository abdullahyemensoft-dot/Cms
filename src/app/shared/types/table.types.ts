export type RowActionHandler<T> = (row: T) => void;

export interface DataTableColumn<T> {
  key: keyof T & string;
  label: string;
  sortable?: boolean;
  format?: (value: T[keyof T], row: T) => string;
  hideOnMobile?: boolean;
}

export interface DataTableAction<T> {
  id: string;
  label: string;
  variant?: 'default' | 'danger';
  handler: RowActionHandler<T>;
}
