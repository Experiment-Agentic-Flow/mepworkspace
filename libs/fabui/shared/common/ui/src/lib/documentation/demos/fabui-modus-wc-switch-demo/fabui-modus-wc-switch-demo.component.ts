import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import { FabuiModusWcSwitch } from '../../../modus-components/forms/switch/fabui-modus-wc-switch.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-switch',
    title: 'Modus Switch',
    selector: '<fabui-modus-wc-switch>',
    path: 'modus-components/forms/switch',
    description: 'CVA wrapper around modus-wc-switch with boolean values.',
    usageTemplate: `
<fabui-modus-wc-switch [formControl]="switchControl" label="Enabled" />
`.trim(),
    usageTs: `
readonly switchControl = new FormControl<boolean>(false, { nonNullable: true });
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-switch-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcSwitch],
  templateUrl: './fabui-modus-wc-switch-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-switch-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcSwitchDemoComponent {
  readonly switchControl = new FormControl<boolean>(false, { nonNullable: true });
}
