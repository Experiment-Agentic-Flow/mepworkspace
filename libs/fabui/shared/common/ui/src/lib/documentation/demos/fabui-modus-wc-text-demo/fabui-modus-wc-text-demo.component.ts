import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcText } from '../../../modus-components/forms/text/fabui-modus-wc-text.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-text',
    title: 'Modus Text',
    selector: '<fabui-modus-wc-text>',
    path: 'modus-components/forms/text',
    description: 'CVA wrapper around modus-wc-text-input with string values.',
    usageTemplate: `
<fabui-modus-wc-text
	[formControl]="textControl"
	label="Name"
	placeholder="Enter name"
></fabui-modus-wc-text>
`.trim(),
    usageTs: `
readonly textControl = new FormControl<string>('Example value', { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-text-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcText],
  templateUrl: './fabui-modus-wc-text-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-text-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcTextDemoComponent {
  readonly textControl = new FormControl<string>('Example value', { nonNullable: true });
}
