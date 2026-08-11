import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AISymbolClass } from '@hcworkspace/shared/estimating/autocount/model';
import { TranslocoModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-ai-symbols-merge-classes-popup',
  imports: [CommonModule, FormsModule, TranslocoModule, DxPopupModule],
  templateUrl: './ai-symbols-merge-classes-popup.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ai-symbols-merge-classes-popup.component.scss',
})
export class AiSymbolsMergeClassesPopupComponent {
  classesToMerge = input.required<AISymbolClass[]>();
  onClose = output<void>();
  readonly otherInput = viewChild<ElementRef<HTMLInputElement>>('otherInput');

  private readonly autocountApi = inject(AutocountApi);

  readonly otherOptionValue = '__other__1e8deefb-d943-4a6a-a726-7f5e8e81764c'; //add guid to be unique and not conflict with any real class name
  readonly selectedOption = signal('');
  readonly otherClassName = signal('');

  readonly isOtherSelected = computed(() => this.selectedOption() === this.otherOptionValue);

  readonly mergedClassName = computed(() => {
    if (this.isOtherSelected()) {
      return this.otherClassName().trim();
    }

    return this.selectedOption().trim();
  });

  readonly isValid = computed(() => this.mergedClassName().length > 0);

  constructor() {
    effect(() => {
      const classes = this.classesToMerge();
      if (classes.length > 0 && !this.selectedOption()) {
        this.selectedOption.set(classes[0].name);
      }
    });

    effect(() => {
      if (!this.isOtherSelected()) {
        return;
      }

      const otherInput = this.otherInput();
      if (!otherInput) {
        return;
      }

      queueMicrotask(() => {
        otherInput.nativeElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    });
  }

  merge(): void {
    if (!this.isValid()) {
      return;
    }

    const allSymbolIds = this.classesToMerge().flatMap((c) => c.symbols.map((s) => s.id));

    this.autocountApi.patchAISymbols({
      symbolsIds: allSymbolIds,
      name: this.mergedClassName(),
    });

    this.onClose.emit();
  }

  close(): void {
    this.onClose.emit();
  }

  onContentReady(e) {
    const contentElement = e.component.content();

    // by removing the 'dx-popup-normal' class we remove padding=16px on dx-popup container
    contentElement.parentElement.classList.remove('dx-popup-normal');
  }
}
