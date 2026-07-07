import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../../../transloco.scope';

@Component({
  selector: 'mep-drawings-page-card-title',
  template: `
    <div class="title-inputs" [class.has-long-number-text]="hasLongNumberText()">
      <input
        #numberInput
        data-test-id="drawing-number-input"
        class="drawing-number"
        type="text"
        placeholder="#"
        [class.invalid]="isInvalid()"
        [value]="inputNumberText()"
        (input)="updateNumberText(numberInput.value)"
        (change)="saveTitle()"
      />
      <input
        #nameInput
        data-test-id="drawing-name-input"
        class="drawing-name"
        type="text"
        maxlength="250"
        [class.invalid]="isInvalid()"
        [value]="inputName()"
        (input)="updateName(nameInput.value)"
        (change)="updateName(nameInput.value); saveTitle()"
      />
    </div>

    @if (validationMessage()) {
      <div class="validation-message">
        <i class="modus-icons">warning_outlined</i>
        <span>{{ validationMessage() }}</span>
      </div>
    }
  `,
  styleUrl: './drawings-page-card.title.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageCardTitleComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly translocoService = inject(TranslocoService);

  readonly drawingId = input.required<string>();

  readonly drawing = computed(() => {
    return this.drawingsFacade.allActiveDrawings().find((drawing) => drawing.id === this.drawingId())!;
  });

  readonly inputNumberText = linkedSignal(() => this.drawing().numberText ?? '');
  readonly inputName = linkedSignal(() => this.drawing().name);
  readonly hasLongNumberText = computed(() => (this.drawing().numberText?.length ?? 0) > 7);

  readonly hasChanges = computed(() => {
    const drawing = this.drawing();
    return (
      this.normalizeInputValue(this.inputName()) !== this.normalizeInputValue(drawing.name) ||
      this.normalizeInputValue(this.inputNumberText()) !== this.normalizeInputValue(drawing.numberText)
    );
  });

  private readonly validationMessageKey = computed(() => {
    const drawing = this.drawing();
    if (!this.hasChanges()) {
      return undefined;
    }

    const nextName = this.normalizeInputValue(this.inputName());
    const nextNumberText = this.normalizeInputValue(this.inputNumberText());
    if (!nextName) {
      return `${featureScopeName}.newDrawingList.drawingNameRequired`;
    }

    const hasDuplicateTitle = this.drawingsFacade.currentActiveAndInactiveDrawings().some((otherDrawing) => {
      return (
        otherDrawing.id !== drawing.id &&
        this.normalizeInputValue(otherDrawing.name) === nextName &&
        this.normalizeInputValue(otherDrawing.numberText) === nextNumberText
      );
    });
    if (hasDuplicateTitle) {
      return `${featureScopeName}.newDrawingList.uniqueNameValidation`;
    }

    return undefined;
  });

  readonly validationMessage = computed(() => {
    const validationMessageKey = this.validationMessageKey();
    return validationMessageKey ? this.translocoService.translate(validationMessageKey) : undefined;
  });

  readonly isInvalid = computed(() => Boolean(this.validationMessageKey()));

  updateNumberText(value: string) {
    this.inputNumberText.set(value);
  }

  updateName(value: string) {
    this.inputName.set(value);
  }

  saveTitle() {
    const drawing = this.drawing();
    if (this.isInvalid()) {
      return;
    }

    const newName = this.normalizeInputValue(this.inputName());
    const newNumberText = this.normalizeInputValue(this.inputNumberText());
    const oldNumberText = drawing.numberText ?? '';
    if (newName === drawing.name && newNumberText === oldNumberText) {
      return;
    }

    this.drawingsFacade.editDrawingNameAndNumber(drawing.id, newName, drawing.name, newNumberText, oldNumberText);
  }

  private normalizeInputValue(value?: string) {
    return value?.trim() ?? '';
  }
}
