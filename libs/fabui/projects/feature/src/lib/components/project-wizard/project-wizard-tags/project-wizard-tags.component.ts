import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, InputSignal, output, signal, untracked, WritableSignal } from '@angular/core';
import {
	FormBuilder,
	FormControl,
	FormGroup,
	ReactiveFormsModule,
} from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { ProjectWizardDraft } from '../project-wizard/project-wizard.models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { TagsFacade } from '@hcworkspace/fabui/shared/tags/data-access';

type TagsFormGroup = FormGroup<{
	tag: FormControl<string>;
}>;

@Component({
	selector: 'fabui-project-wizard-tags',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
	templateUrl: './project-wizard-tags.component.html',
	styleUrls: ['./project-wizard-tags.component.scss'],
})
export class ProjectWizardTagsComponent {
	readonly project: InputSignal<Partial<ProjectWizardDraft>> = input.required<Partial<ProjectWizardDraft>>();

	readonly valueChange = output<Partial<ProjectWizardDraft>>();
	readonly validityChange = output<boolean>();

	private readonly formBuilder = inject(FormBuilder);
	private readonly tagsFacade = inject(TagsFacade);

	readonly form: TagsFormGroup = this.formBuilder.group({
		tag: this.formBuilder.control<string>('', { nonNullable: true }),
	});

	readonly tags: WritableSignal<string[]> = signal<string[]>([]);
  readonly tagsLoading = toSignal(this.tagsFacade.loading$, { initialValue: false });

	readonly tagQuery = signal('');
	private readonly apiTags = toSignal(this.tagsFacade.tags$, { initialValue: [] });
	readonly suggestions = computed(() => {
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
				this.tagQuery.set(value);
				if (value.length > 0) {
					this.tagsFacade.getTags({ query: value, pageIndex: 0, pageSize: 10 });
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
	}

	addTag(): void {
		const value = this.form.controls.tag.value.trim();
		if (!value) {
			return;
		}
		const current = this.tags();
		const exists = current.some((tag) => tag.toLowerCase() === value.toLowerCase());
		if (exists) {
			this.form.controls.tag.setValue('', { emitEvent: false });
			this.tagQuery.set('');
			return;
		}
		this.tags.set([...current, value]);
		this.form.controls.tag.setValue('', { emitEvent: false });
		this.tagQuery.set('');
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
