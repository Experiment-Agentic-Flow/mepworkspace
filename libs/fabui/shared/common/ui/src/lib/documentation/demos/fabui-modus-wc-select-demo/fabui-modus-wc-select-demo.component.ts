import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import type { DocEntry } from '../../doc-entry.model';
import {
  FabuiModusWcSelect,
  ISelectOption,
} from '../../../modus-components/forms/select/fabui-modus-wc-select.component';

export const DOC_ENTRIES: DocEntry[] = [
  {
    id: 'fabui-modus-wc-select',
    title: 'Modus Select',
    selector: '<fabui-modus-wc-select>',
    path: 'modus-components/forms/select',
    description: 'CVA wrapper around modus-wc-select with string values from options.',
    usageTemplate: `
<fabui-modus-wc-select
	[formControl]="selectControl"
	label="Status"
	[options]="selectOptions"
></fabui-modus-wc-select>
`.trim(),
    usageTs: `
readonly selectControl = new FormControl<string>('planned', { nonNullable: true });
readonly selectOptions: ISelectOption[] = [
	{ label: 'Planned', value: 'planned' },
	{ label: 'In progress', value: 'in-progress' },
	{ label: 'Blocked', value: 'blocked' },
];
`.trim(),
  },
];

@Component({
  selector: 'fabui-shared-common-ui-doc-modus-wc-select-demo',
  standalone: true,
  imports: [ReactiveFormsModule, FabuiModusWcSelect],
  templateUrl: './fabui-modus-wc-select-demo.component.html',
  styleUrls: ['../demo-shared.scss', './fabui-modus-wc-select-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModusWcSelectDemoComponent {
  readonly selectControl = new FormControl<string>('planned', { nonNullable: true });
  readonly selectOptions: ISelectOption[] = [
    { label: 'Planned', value: 'planned' },
    { label: 'In progress', value: 'in-progress' },
    { label: 'Blocked', value: 'blocked' },
  ];
}
