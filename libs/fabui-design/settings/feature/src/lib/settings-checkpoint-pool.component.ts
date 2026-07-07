import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ModusWcButtonComponent,
  ModusWcSelectComponent,
  ModusWcSwitchComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  CheckpointPoolService,
  DEPARTMENT_LABELS,
  Department,
} from '@hcworkspace/fabui-design/shop-floor/data-access';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-settings-checkpoint-pool',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModusWcButtonComponent,
    ModusWcSelectComponent,
    ModusWcSwitchComponent,
    ModusWcTextInputComponent,
  ],
  templateUrl: './settings-checkpoint-pool.component.html',
  styleUrl: './settings-checkpoint-pool.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsCheckpointPoolComponent {
  readonly pool = inject(CheckpointPoolService);
  readonly departmentLabels = DEPARTMENT_LABELS;

  newCheckpointName = '';
  newCheckpointDepartment: Department = 'Fabrication';

  readonly departmentOptions = [
    { value: 'Fabrication', label: 'Fabrication' },
    { value: 'Shipping', label: 'Shipping' },
    { value: 'Field', label: 'Field' },
  ];

  onToggleEnabled(checkpointId: string, enabled: boolean): void {
    this.pool.setEnabled(checkpointId, enabled);
  }

  onDepartmentChange(checkpointId: string, event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) as Department;
    if (value) {
      this.pool.updateCheckpoint(checkpointId, { department: value });
    }
  }

  onAddCheckpoint(): void {
    const name = this.newCheckpointName.trim();
    if (!name) return;
    this.pool.addCheckpoint(name, this.newCheckpointDepartment);
    this.newCheckpointName = '';
  }

  onNewDepartmentChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) as Department;
    if (value) this.newCheckpointDepartment = value;
  }
}
