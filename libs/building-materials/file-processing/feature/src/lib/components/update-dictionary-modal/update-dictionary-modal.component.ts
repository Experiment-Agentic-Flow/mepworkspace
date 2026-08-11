import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { CalculationChangesResponse, TargetField } from '@hcworkspace/building-materials/file-processing/model';
import { DxDataGridModule } from 'devextreme-angular';
import { ModusWcButton, ModusWcIcon, ModusWcModal } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-update-dictionary-modal',
  imports: [ModusWcButton, ModusWcIcon, ModusWcModal, DxDataGridModule],
  templateUrl: './update-dictionary-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./update-dictionary-modal.component.scss'],
})
export class UpdateDictionaryModalComponent {
  readonly changes = input<CalculationChangesResponse>();
  readonly targetFields = input<TargetField[]>([]);
  readonly showStepResetWarning = input<boolean>(false);

  readonly confirm = output<void>();

  private readonly requiredFieldNames = computed(
    () =>
      new Set(
        this.targetFields()
          .filter((f) => f.required)
          .map((f) => f.name)
      )
  );

  readonly hasPrimaryKeyChanges = computed(() => !!this.changes()?.primaryKeyChanges?.length);
  readonly hasMappingChanges = computed(() => !!this.changes()?.mappingChanges?.length);
  readonly hasBusinessRuleChanges = computed(() => !!this.changes()?.calculationChanges?.length);

  readonly mappingChangesCount = computed(() => this.changes()?.mappingChanges?.length ?? 0);
  readonly calculationChangesCount = computed(() => this.changes()?.calculationChanges?.length ?? 0);

  readonly pkExpanded = signal(true);
  readonly mappingExpanded = signal(true);
  readonly ruleExpanded = signal(true);

  isRequired(fieldName: string): boolean {
    return this.requiredFieldNames().has(fieldName);
  }

  openModal(): void {
    document.querySelector<HTMLDialogElement>('#update-dictionary-modal')?.show();
  }

  closeModal(): void {
    document.querySelector<HTMLDialogElement>('#update-dictionary-modal')?.close();
  }

  onConfirm(): void {
    this.closeModal();
    this.confirm.emit();
  }

  onCancel(): void {
    this.closeModal();
  }
}
