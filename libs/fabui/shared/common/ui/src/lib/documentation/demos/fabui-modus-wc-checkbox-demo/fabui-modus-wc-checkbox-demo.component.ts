import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcCheckbox } from '../../../modus-components/forms/checkbox/fabui-modus-wc-checkbox.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-checkbox',
    title: 'Modus Checkbox',
    selector: '<fabui-modus-wc-checkbox>',
    path: 'modus-components/forms/checkbox',
    description: 'CVA wrapper around modus-wc-checkbox with boolean form values.',
    usageTemplate: `
<fabui-modus-wc-checkbox [formControl]="checkboxControl" label="Active" />
`.trim(),
    usageTs: `
readonly checkboxControl = new FormControl<boolean>(true, { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-checkbox-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcCheckbox],
  templateUrl: './fabui-modus-wc-checkbox-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-checkbox-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcCheckboxDemoComponent {
  readonly checkboxControl = new FormControl<boolean>(true, { nonNullable: true });
}
