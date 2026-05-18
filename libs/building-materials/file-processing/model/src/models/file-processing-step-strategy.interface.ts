import { Signal } from '@angular/core';

export interface FileProcessingStepStrategy {
  readonly isSaving: Signal<boolean>;
  readonly isContinueDisabled: Signal<boolean>;
  readonly hasDraftSave: Signal<boolean>;

  onContinue(): void;
  onSaveDraft?(): void;
}
