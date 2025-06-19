import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { TranslocoDirective } from '@ngneat/transloco';
import { SearchResultService } from '../../application-services/search-result.service';

@Component({
  selector: 'mep-autocount-editable-name',
  standalone: true,
  imports: [FormsModule, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t; read: 'autoCount.editableSearchName'"
      [class.editing]="isEditing()"
      [class.h5text]="textStyle() === 'h5text'"
      [class.h6text]="textStyle() === 'h6text'"
      [title]="searchName()"
    >
      @if (isEditing()) {
        <input
          data-test-id="editAutoCountNameInput"
          #input
          type="text"
          [(ngModel)]="inputValue"
          (blur)="onInputBlur()"
          (keydown)="onInputKeydown($event)"
          (click)="$event.stopPropagation()"
        />
      } @else {
        <div>{{ previewValue() }}</div>
      }
      <button
        [title]="t('editButtonTooltip')"
        data-test-id="editAutoCountNameButton"
        (click)="$event.stopPropagation(); onEditButtonClick()"
      >
        <i class="modus-icons">pencil</i>
      </button>
    </span>
  `,
  styleUrl: './autocount-editable-name.component.scss',
})
export class AutoCountEditableNameComponent {
  /** The primary or secondary search for which the name can be edited. */
  readonly search = input.required<SearchResult>();
  readonly primarySearchId = input.required<string>();

  readonly textStyle = input<'h3text' | 'h5text' | 'h6text'>('h3text');

  @ViewChild('input', { static: false }) inputElementRef: ElementRef<HTMLInputElement>;

  readonly searchName = computed(() => this.search()?.name);

  readonly isEditing = signal(false);
  readonly toggleEditing = output<boolean>();

  inputValue = signal('');

  readonly previewValue = computed(() => {
    return this.searchResultService.getSearchTitle({
      name: this.inputValue(),
      startDate: this.search()?.startDate,
    });
  });

  constructor(
    private autocountFacade: AutocountFacade,
    private searchResultService: SearchResultService
  ) {
    effect(
      () => {
        this.inputValue.set(this.searchName());
      },
      { allowSignalWrites: true }
    );
  }

  onEditButtonClick() {
    if (!this.isEditing()) {
      this.startEditing();
    }
  }

  onInputKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.save();
    } else if (event.key === 'Escape') {
      this.cancel();
    }
  }

  onInputBlur() {
    this.save();
  }

  private save() {
    const inputValue = this.inputValue();

    if (inputValue !== this.searchName()) {
      const primarySearchId = this.primarySearchId();
      const searchId = this.search().searchId;

      const isSecondary = primarySearchId !== searchId;
      if (isSecondary) {
        this.autocountFacade.patchSubSearch(primarySearchId, searchId, { name: inputValue });
      } else {
        this.autocountFacade.patchSearch(searchId, { name: inputValue });
      }
    }

    this.stopEditing();
  }

  private cancel() {
    this.inputValue.set(this.searchName());
    this.stopEditing();
  }

  private startEditing() {
    this.isEditing.set(true);
    this.toggleEditing.emit(true);

    setTimeout(() => {
      this.inputElementRef.nativeElement.select();
    });
  }

  private stopEditing() {
    this.isEditing.set(false);
    this.toggleEditing.emit(false);
  }
}
