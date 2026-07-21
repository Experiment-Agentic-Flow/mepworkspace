import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcRadio } from '../../../modus-components/forms/radio/fabui-modus-wc-radio.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-radio',
    title: 'Modus Radio',
    selector: '<fabui-modus-wc-radio>',
    path: 'modus-components/forms/radio',
    description: 'CVA wrapper around modus-wc-radio with boolean values.',
    usageTemplate: `
<fabui-modus-wc-radio
	[formControl]="radioControl"
	label="Option A"
	name="group-a"
></fabui-modus-wc-radio>
`.trim(),
    usageTs: `
readonly radioControl = new FormControl<boolean>(true, { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-radio-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcRadio],
  templateUrl: './fabui-modus-wc-radio-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-radio-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcRadioDemoComponent {
  readonly radioControl = new FormControl<boolean>(true, { nonNullable: true });
}
