import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcDate } from '../../../modus-components/forms/date/fabui-modus-wc-date.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-date',
    title: 'Modus Date',
    selector: '<fabui-modus-wc-date>',
    path: 'modus-components/forms/date',
    description: 'CVA wrapper around modus-wc-date with ISO date string values.',
    usageTemplate: `
<fabui-modus-wc-date
	[formControl]="dateControl"
	label="Start date"
></fabui-modus-wc-date>
`.trim(),
    usageTs: `
readonly dateControl = new FormControl<string>('2026-04-29', { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-date-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcDate],
  templateUrl: './fabui-modus-wc-date-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-date-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcDateDemoComponent {
  readonly dateControl = new FormControl<string>('2026-04-29', { nonNullable: true });
}
