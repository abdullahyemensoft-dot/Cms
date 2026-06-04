import { Component, input } from '@angular/core';
import { DataTableAction, DataTableColumn } from '../../types/table.types';

/**
 * Generic standalone table — T is the row type (e.g. Car).
 * Uses Angular input() signals and @for control flow.
 */
@Component({
  selector: 'app-data-table',
  standalone: true,
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.css',
})
export class DataTableComponent<T extends { id: number }> {
  rows = input.required<T[]>();
  columns = input.required<DataTableColumn<T>[]>();
  actions = input<DataTableAction<T>[]>([]);
  emptyMessage = input('No records found.');
  trackBy = input<keyof T & string>('id');

  cellValue(row: T, column: DataTableColumn<T>): string {
    const raw = row[column.key];
    if (column.format) {
      return column.format(raw as T[keyof T], row);
    }
    if (raw === undefined || raw === null) return '—';
    return String(raw);
  }

  onAction(action: DataTableAction<T>, row: T): void {
    action.handler(row);
  }
}
