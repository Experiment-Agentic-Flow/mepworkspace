import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  WritableSignal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FabuiModusWcText } from '@hcworkspace/fabui/shared/common/ui';
import { TagsFacade } from '@hcworkspace/fabui/shared/tags/data-access';
import { TagType } from '@hcworkspace/fabui/shared/tags/models';
import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged, filter, map, startWith } from 'rxjs';
import { featureScopeFactory } from '../../../../transloco.scope';

type TagsFormGroup = FormGroup<{
  tag: FormControl<string>;
}>;

@Component({
  selector: 'fabui-wp-form-tags',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule, FabuiModusWcText],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './form-tags.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./form-tags.component.scss'],
})
export class WpFormTagsComponent {
  readonly maxTags = 5;
  readonly maxTagLength = 20;

  readonly workPackage = input<IWorkPackage | null>(null);

  readonly valueChange = output<{ tags: string[] }>();
  readonly validityChange = output<boolean>();
  readonly touched = output<void>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly tagsFacade = inject(TagsFacade);

  readonly form: TagsFormGroup = this.formBuilder.group({
    tag: this.formBuilder.control<string>('', { nonNullable: true }),
  });

  readonly tags: WritableSignal<string[]> = signal<string[]>([]);
  readonly tagsLoading = toSignal(this.tagsFacade.loading$, { initialValue: false });
  readonly isTagInputFocused = signal(false);
  readonly isTagLimitReached = computed(() => this.tags().length >= this.maxTags);

  private readonly tagInputValue = toSignal(
    this.form.controls.tag.valueChanges.pipe(startWith(this.form.controls.tag.value)),
    { initialValue: this.form.controls.tag.value }
  );
  readonly tagInputLength = computed(() => this.tagInputValue().length);
  readonly tagQuery = signal('');
  private readonly apiTags = toSignal(this.tagsFacade.tags$, { initialValue: [] });

  readonly suggestions = computed(() => {
    if (this.isTagLimitReached()) return [];
    const query = this.tagQuery().trim().toLowerCase();
    if (!query) return [];
    const existing = new Set(this.tags().map((t) => t.toLowerCase()));
    return this.apiTags()
      .filter((t) => t.toLowerCase().includes(query))
      .filter((t) => !existing.has(t.toLowerCase()))
      .slice(0, 10);
  });

  readonly showCreateOption = computed(() => {
    const query = this.tagQuery();
    if (!query) return false;
    return !this.tags().includes(query) && !this.suggestions().includes(query);
  });

  private readonly navigableOptionsCount = computed(
    () => this.suggestions().length + (this.showCreateOption() ? 1 : 0)
  );

  readonly highlightedIndex = signal(-1);
  private readonly suggestionsDismissed = signal(false);
  readonly suggestionsOpen = computed(
    () =>
      !this.isTagLimitReached() && !this.suggestionsDismissed() && (this.suggestions().length > 0 || !!this.tagQuery())
  );

  private _touchedEmitted = false;

  constructor() {
    this.form.controls.tag.valueChanges
      .pipe(
        map((v) => v.trim()),
        debounceTime(200),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((value) => {
        if (this.isTagLimitReached()) {
          this.tagQuery.set('');
          return;
        }
        this.tagQuery.set(value);
        this.suggestionsDismissed.set(false);
        this.highlightedIndex.set(-1);
        if (value.length > 0) {
          this.tagsFacade.getTags({ tagType: TagType.WorkPackage, query: value, pageIndex: 0, pageSize: 10 });
        }
      });

    effect(() => {
      const incoming = [...(this.workPackage()?.tags ?? [])];
      this._touchedEmitted = false;
      this.form.markAsPristine();
      const current = untracked(() => this.tags());
      if (!this.areTagsEqual(current, incoming)) {
        this.tags.set(incoming);
      }
    });

    effect(() => {
      const tagControl = this.form.controls.tag;
      if (this.isTagLimitReached()) {
        if (tagControl.enabled) tagControl.disable({ emitEvent: false });
        tagControl.setValue('', { emitEvent: false });
        this.tagQuery.set('');
        this.isTagInputFocused.set(false);
        return;
      }
      if (tagControl.disabled) tagControl.enable({ emitEvent: false });
    });

    effect(() => {
      // Suggestions can change asynchronously (e.g. when the API response for
      // tagsFacade.tags$ lands) independent of the debounced input handler.
      // Reset the highlight whenever the suggestion list itself changes so a
      // stale index can never point at a different/missing row.
      this.suggestions();
      untracked(() => this.highlightedIndex.set(-1));
    });

    this.form.valueChanges
      .pipe(
        filter(() => this.form.dirty),
        takeUntilDestroyed()
      )
      .subscribe(() => this.emitTouchedOnce());
  }

  addTag(): void {
    if (this.isTagLimitReached()) return;
    const value = this.form.controls.tag.value.trim().slice(0, this.maxTagLength);
    if (!value) return;
    const current = this.tags();
    if (current.some((t) => t.toLowerCase() === value.toLowerCase())) {
      this.form.controls.tag.setValue('');
      this.tagQuery.set('');
      this.closeSuggestions();
      return;
    }
    this.tags.set([...current, value]);
    this.form.controls.tag.setValue('');
    this.tagQuery.set('');
    this.closeSuggestions();
    this.emitTouchedOnce();
    this.emitChange();
  }

  selectSuggestion(tag: string): void {
    this.form.controls.tag.setValue(tag, { emitEvent: false });
    this.addTag();
  }

  setHighlightedIndex(index: number): void {
    this.highlightedIndex.set(index);
  }

  removeTag(tag: string): void {
    this.tags.set(this.tags().filter((t) => t !== tag));
    this.emitTouchedOnce();
    this.emitChange();
  }

  private emitTouchedOnce(): void {
    if (!this._touchedEmitted) {
      this._touchedEmitted = true;
      this.touched.emit();
    }
  }

  private emitChange(): void {
    this.valueChange.emit({ tags: this.tags() });
    this.validityChange.emit(true);
  }

  onTagInputFocusChange(isFocused: boolean): void {
    this.isTagInputFocused.set(isFocused);
  }

  onTagInputKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.suggestionsDismissed.set(false);
        this.moveHighlight(1);
        return;
      case 'ArrowUp':
        event.preventDefault();
        this.suggestionsDismissed.set(false);
        this.moveHighlight(-1);
        return;
      case 'Escape':
        event.preventDefault();
        this.suggestionsDismissed.set(true);
        this.highlightedIndex.set(-1);
        return;
      case 'Enter': {
        event.preventDefault();
        const index = this.highlightedIndex();
        const suggestions = this.suggestions();
        if (index >= 0 && index < suggestions.length) {
          this.selectSuggestion(suggestions[index]);
          return;
        }
        this.addTag();
        return;
      }
    }
  }

  private moveHighlight(direction: 1 | -1): void {
    const count = this.navigableOptionsCount();
    if (count === 0) return;
    const current = this.highlightedIndex();
    const next =
      current === -1 ? (direction === 1 ? 0 : count - 1) : Math.min(Math.max(current + direction, 0), count - 1);
    this.highlightedIndex.set(next);
  }

  private closeSuggestions(): void {
    this.highlightedIndex.set(-1);
    this.suggestionsDismissed.set(false);
  }

  private areTagsEqual(a: string[], b: string[]): boolean {
    if (a.length !== b.length) return false;
    return a.every((v, i) => v === b[i]);
  }
}
