import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcNumber } from '../../../modus-components/forms/number/fabui-modus-wc-number.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-number',
    title: 'Modus Number',
    selector: '<fabui-modus-wc-number>',
    path: 'modus-components/forms/number',
    description: 'CVA wrapper around modus-wc-number-input with string values.',
    usageTemplate: `
<fabui-modus-wc-number
	[formControl]="numberControl"
	label="Quantity"
	[min]="0"
	[max]="100"
	[step]="1"
></fabui-modus-wc-number>
`.trim(),
    usageTs: `
readonly numberControl = new FormControl<string>('12', { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-number-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcNumber],
  templateUrl: './fabui-modus-wc-number-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-number-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcNumberDemoComponent {
  readonly numberControl = new FormControl<string>('12', { nonNullable: true });
}
