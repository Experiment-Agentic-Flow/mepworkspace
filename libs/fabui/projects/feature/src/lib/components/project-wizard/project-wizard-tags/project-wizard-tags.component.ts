import {
  Component,
  effect,
  inject,
  input,
  InputSignal,
  output,
  signal,
  untracked,
  WritableSignal,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Project } from '@hcworkspace/fabui/projects/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

type TagsFormGroup = FormGroup<{
  tag: FormControl<string>;
}>;

@Component({
  selector: 'fabui-project-wizard-tags',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule],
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
  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);

  readonly form: TagsFormGroup = this.formBuilder.group({
    tag: this.formBuilder.control<string>('', { nonNullable: true }),
  });

  readonly tags: WritableSignal<string[]> = signal<string[]>([]);

  constructor() {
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
      return;
    }
    this.tags.set([...current, value]);
    this.form.controls.tag.setValue('', { emitEvent: false });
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
