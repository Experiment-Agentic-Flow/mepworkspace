import { Signal } from '@angular/core';

export interface FileProcessingStepStrategy {
  readonly isSaving: Signal<boolean>;
  readonly isContinueDisabled: Signal<boolean>;
  readonly hasDraftSave: Signal<boolean>;
  readonly isReadOnly?: Signal<boolean>;
  readonly statusFilter?: Signal<Set<string>>;

  onContinue(): void;
  onSaveDraft?(): void;
  onFilterToggle?(status: string): void;
  onSelectAllFilters?(): void;
}
