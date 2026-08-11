import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  input,
  output,
  signal,
  effect,
  inject,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DxTextAreaModule } from 'devextreme-angular';
import { ModusWcButton, ModusWcButtonGroup, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import {
  CalculationSourceField,
  BusinessRuleSidebarMode,
  BusinessRuleInputMode,
  BusinessRuleSubmitEvent,
  SIDEBAR_MODE,
  INPUT_MODE,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-business-rule-sidebar',
  imports: [FormsModule, DxTextAreaModule, ModusWcButton, ModusWcButtonGroup, ModusWcIcon],
  templateUrl: './business-rule-sidebar.component.html',
  styleUrls: ['./business-rule-sidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BusinessRuleSidebarComponent implements OnDestroy {
  private readonly facade = inject(FileProcessingFacade);

  readonly INPUT_MODE = INPUT_MODE;
  readonly SIDEBAR_MODE = SIDEBAR_MODE;
  readonly isOpen = input<boolean>(false);
  readonly mode = input<BusinessRuleSidebarMode>(SIDEBAR_MODE.CREATE);
  readonly targetField = input<string>('');
  readonly sourceFields = input<CalculationSourceField[]>([]);
  readonly existingFormula = input<string | null>(null);
  readonly existingDescription = input<string | null>(null);

  readonly close = output<void>();
  readonly submit = output<BusinessRuleSubmitEvent>();
  readonly inputMode = signal<BusinessRuleInputMode>(INPUT_MODE.NATURAL);
  readonly descriptionInput = signal<string>('');
  readonly formulaInput = signal<string>('');
  readonly generatedExpression = signal<string | null>('Test generated expression');
  readonly generatedSummary = signal<string | null>('Test generated summary');

  readonly isValidating = toSignal(this.facade.isFormulaValidating$, { initialValue: false });
  readonly isValid = toSignal(this.facade.isFormulaValid$, { initialValue: false });
  readonly validationError = toSignal(this.facade.formulaValidationError$, { initialValue: null });

  readonly title = computed(() =>
    this.mode() === SIDEBAR_MODE.CREATE ? 'Create New Business Rule' : 'Edit Business Rule'
  );

  readonly sourceFieldNames = computed(() => {
    const names = this.sourceFields().map((f) => f.name);
    return names;
  });

  readonly currentFormula = computed(() =>
    this.inputMode() === INPUT_MODE.NATURAL ? this.generatedExpression() : this.formulaInput()
  );

  readonly formulaDiffersFromExisting = computed(() => {
    const current = this.currentFormula();
    const existing = this.existingFormula();
    if (!current || !existing) {
      return true;
    }
    return current.trim() !== existing.trim();
  });

  readonly isSubmitDisabled = computed(() => {
    const formula = this.currentFormula();
    return !formula || !this.isValid() || this.isValidating();
  });

  readonly isSaveAsNewDisabled = computed(() => {
    return this.isSubmitDisabled() || !this.formulaDiffersFromExisting();
  });

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    });

    effect(() => {
      if (this.isOpen() && this.mode() === SIDEBAR_MODE.EDIT) {
        const formula = this.existingFormula();
        const description = this.existingDescription();
        if (formula) {
          this.formulaInput.set(formula);
        }
        if (description) {
          this.descriptionInput.set(description);
        }
      }
    });

    effect(() => {
      if (!this.isOpen()) {
        this.resetState();
      }
    });
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  private triggerValidation(formula: string): void {
    if (formula.trim()) {
      this.facade.validateFormula(formula, this.sourceFieldNames());
    }
  }

  setInputMode(mode: BusinessRuleInputMode): void {
    this.inputMode.set(mode);
    this.facade.resetFormulaValidation();
  }

  onFormulaKeyDown(event: { event: KeyboardEvent }): void {
    if (event.event.key === 'Enter') {
      event.event.preventDefault();
      event.event.stopPropagation();

      const value = (event.event.target as HTMLTextAreaElement).value;
      this.formulaInput.set(value);
      this.triggerValidation(value);
    }
  }

  generateExpression(): void {
    const description = this.descriptionInput();
    if (!description.trim()) {
      return;
    }
    // TODO: Call AI generation API
  }

  onDescriptionKeyDown(event: { event: KeyboardEvent }): void {
    if (event.event.key === 'Enter') {
      event.event.preventDefault();
      event.event.stopPropagation();

      const value = (event.event.target as HTMLTextAreaElement).value;
      this.descriptionInput.set(value);
      this.generateExpression();
    }
  }

  onClose(): void {
    this.close.emit();
  }

  onCreate(): void {
    this.submitForm(false);
  }

  onSaveAsNew(): void {
    this.submitForm(true);
  }

  onUpdate(): void {
    this.submitForm(false);
  }

  private submitForm(saveAsNew: boolean): void {
    const isNatural = this.inputMode() === INPUT_MODE.NATURAL;
    this.submit.emit({
      targetField: this.targetField(),
      formula: isNatural ? this.generatedExpression() : this.formulaInput(),
      description: isNatural ? this.descriptionInput() : null,
      saveAsNew,
    });
  }

  private resetState(): void {
    this.inputMode.set(INPUT_MODE.NATURAL);
    this.descriptionInput.set('');
    this.formulaInput.set('');
    this.generatedExpression.set(null);
    this.generatedSummary.set(null);
    this.facade.resetFormulaValidation();
  }
}
