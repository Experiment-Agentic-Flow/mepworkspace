import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcTime } from '../../../modus-components/forms/time/fabui-modus-wc-time.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-time',
    title: 'Modus Time',
    selector: '<fabui-modus-wc-time>',
    path: 'modus-components/forms/time',
    description: 'CVA wrapper around modus-wc-time-input with 24-hour time strings.',
    usageTemplate: `
<fabui-modus-wc-time
	[formControl]="timeControl"
	label="Start time"
	[showSeconds]="false"
></fabui-modus-wc-time>
`.trim(),
    usageTs: `
readonly timeControl = new FormControl<string>('09:30', { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-time-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcTime],
  templateUrl: './fabui-modus-wc-time-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-time-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcTimeDemoComponent {
  readonly timeControl = new FormControl<string>('09:30', { nonNullable: true });
}
