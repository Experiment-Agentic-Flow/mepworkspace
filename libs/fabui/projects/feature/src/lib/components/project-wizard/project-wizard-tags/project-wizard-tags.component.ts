import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  InputSignal,
  output,
  signal,
  untracked,
  WritableSignal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TagsFacade } from '@hcworkspace/fabui/shared/tags/data-access';
import { TagType } from '@hcworkspace/fabui/shared/tags/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged, map, startWith } from 'rxjs';
import { featureScopeFactory } from '../../../transloco.scope';
import { Project } from '@hcworkspace/fabui/projects/models';

import { FabuiModusWcText } from '@hcworkspace/fabui/shared/common/ui';

type TagsFormGroup = FormGroup<{
  tag: FormControl<string>;
}>;

@Component({
  selector: 'fabui-project-wizard-tags',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule, FabuiModusWcText],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-wizard-tags.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-wizard-tags.component.scss'],
})
export class ProjectWizardTagsComponent {
  readonly maxTags = 5;
  readonly maxTagLength = 20;

  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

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
    if (this.isTagLimitReached()) {
      return [];
    }
    const query = this.tagQuery().trim().toLowerCase();
    if (!query) {
      return [];
    }
    const existing = new Set(this.tags().map((tag) => tag.toLowerCase()));
    return this.apiTags()
      .filter((tag) => tag.toLowerCase().includes(query))
      .filter((tag) => !existing.has(tag.toLowerCase()))
      .slice(0, 10);
  });

  constructor() {
    this.form.controls.tag.valueChanges
      .pipe(
        map((value) => value.trim()),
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
        if (value.length > 0) {
          this.tagsFacade.getTags({ tagType: TagType.Project, query: value, pageIndex: 0, pageSize: 10 });
        }
      });

    effect(() => {
      const incoming = [...(this.project().tags ?? [])];
      const current = untracked(() => this.tags());
      if (!this.areEqual(current, incoming)) {
        this.tags.set(incoming);
      }
    });

    effect(() => {
      this.valueChange.emit({ tags: this.tags() });
      this.validityChange.emit(true);
    });

    effect(() => {
      const tagControl = this.form.controls.tag;
      if (this.isTagLimitReached()) {
        if (tagControl.enabled) {
          tagControl.disable({ emitEvent: false });
        }
        tagControl.setValue('', { emitEvent: false });
        this.tagQuery.set('');
        this.isTagInputFocused.set(false);
        return;
      }

      if (tagControl.disabled) {
        tagControl.enable({ emitEvent: false });
      }
    });
  }

  addTag(): void {
    if (this.isTagLimitReached()) {
      return;
    }

    const value = this.form.controls.tag.value.trim().slice(0, this.maxTagLength);
    if (!value) {
      return;
    }
    const current = this.tags();
    const exists = current.some((tag) => tag.toLowerCase() === value.toLowerCase());
    if (exists) {
      this.form.controls.tag.setValue('');
      this.tagQuery.set('');
      return;
    }
    this.tags.set([...current, value]);
    this.form.controls.tag.setValue('');
    this.tagQuery.set('');
  }

  onTagInputFocusChange(isFocused: boolean): void {
    this.isTagInputFocused.set(isFocused);
  }

  selectSuggestion(tag: string): void {
    this.form.controls.tag.setValue(tag, { emitEvent: false });
    this.addTag();
  }

  removeTag(tag: string): void {
    this.tags.set(this.tags().filter((existing) => existing !== tag));
  }

  onTagInputKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.addTag();
    }
  }

  private areEqual(left: string[], right: string[]): boolean {
    if (left.length !== right.length) {
      return false;
    }
    return left.every((value, index) => value === right[index]);
  }
}
