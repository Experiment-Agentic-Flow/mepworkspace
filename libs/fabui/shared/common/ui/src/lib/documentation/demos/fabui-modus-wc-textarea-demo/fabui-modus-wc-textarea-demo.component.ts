import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcTextarea } from '../../../modus-components/forms/textarea/fabui-modus-wc-textarea.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-textarea',
    title: 'Modus Textarea',
    selector: '<fabui-modus-wc-textarea>',
    path: 'modus-components/forms/textarea',
    description: 'CVA wrapper around modus-wc-textarea with multi-line string values.',
    usageTemplate: `
<fabui-modus-wc-textarea
	[formControl]="textareaControl"
	label="Notes"
	[rows]="4"
></fabui-modus-wc-textarea>
`.trim(),
    usageTs: `
readonly textareaControl = new FormControl<string>('Short note for the demo.', { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-textarea-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcTextarea],
  templateUrl: './fabui-modus-wc-textarea-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-textarea-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcTextareaDemoComponent {
  readonly textareaControl = new FormControl<string>('Short note for the demo.', { nonNullable: true });
}
