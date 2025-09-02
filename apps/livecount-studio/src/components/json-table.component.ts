import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  standalone: true,
  imports: [JsonPipe],
  selector: 'lcs-json-table',
  template: `<table>
    <thead>
      <tr>
        <th>#</th>
        @for (column of tableData().columns; track column) {
          <th>{{ column }}</th>
        }
      </tr>
    </thead>
    <tbody>
      @for (row of tableData().rows; track row) {
        <tr>
          <td>{{ $index + 1 }}</td>
          @for (column of tableData().columns; track column) {
            <td>{{ row[column] | json }}</td>
          }
        </tr>
      }
    </tbody>
  </table>`,
  styles: `
    td,
    th {
      padding: 4px 12px;
      border-left: 1px solid #bbb;
      border-right: 1px solid #bbb;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JsonTableComponent {
  readonly json = input<Record<string, any>[]>([]);

  readonly tableData = computed(() => {
    const rows: Record<string, any>[] = [];
    const columns = new Set<string>();
    this.json().forEach((item) => {
      if (typeof item === 'object' && item !== null) {
        rows.push(item);
        Object.keys(item).forEach((key) => columns.add(key));
      }
    });
    return { rows, columns: Array.from(columns) };
  });
}
