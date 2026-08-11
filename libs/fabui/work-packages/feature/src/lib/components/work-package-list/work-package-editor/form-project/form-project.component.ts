import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, output, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AutocompleteAssociation,
  FabuiModusWCAutocomplete,
  SearchAutocompleteItemsFn,
} from '@hcworkspace/fabui/shared/common/ui';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { filter, map } from 'rxjs';
import { IProjectAssociation } from '@hcworkspace/fabui/work-packages/models';
import { featureScopeFactory } from '../../../../transloco.scope';

export interface ProjectFormValue {
  projectId: string | null;
  project: IProjectAssociation | null;
}

type ProjectFormGroup = FormGroup<{
  project: FormControl<AutocompleteAssociation | null>;
}>;

@Component({
  selector: 'fabui-wp-form-project',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule, FabuiModusWCAutocomplete],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './form-project.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./form-project.component.scss'],
})
export class WpFormProjectComponent {
  /** Pre-selected project ID (creation context — pass when the editor is opened from a project). */
  readonly projectId = input<string | null>(null);
  /** Pre-selected project name (displayed as the initial autocomplete value). */
  readonly projectName = input<string | null>(null);
  /** When true, disables the project autocomplete (e.g., while defaults are being fetched). */
  readonly disabled = input<boolean>(false);
  /** When true, the project value stays in the form (and is submitted) but cannot be edited. */
  readonly readOnly = input<boolean>(false);

  readonly valueChange = output<ProjectFormValue>();
  readonly validityChange = output<boolean>();
  readonly touched = output<void>();

  private _touched = false;

  private readonly formBuilder = inject(FormBuilder);
  private readonly projectsService = inject(ProjectsService);

  readonly form: ProjectFormGroup = this.formBuilder.group({
    project: this.formBuilder.control<AutocompleteAssociation | null>(null, [Validators.required]),
  });

  readonly searchProjects: SearchAutocompleteItemsFn = (nameFilter?: string) =>
    this.projectsService
      .searchProjects({
        search: nameFilter ? { keyword: { value: nameFilter } } : undefined,
        pagination: { type: 'page', pageIndex: 0, pageSize: 20 },
      })
      .pipe(
        map((response) =>
          (response.data ?? [])
            .filter((p): p is { id: string; name: string } => !!p.id && !!p.name)
            .map((p) => ({ id: p.id, name: p.name }))
        )
      );

  constructor() {
    // Disable/enable the project control based on the disabled input
    effect(() => {
      if (this.disabled()) {
        this.form.controls.project.disable({ emitEvent: false });
      } else {
        this.form.controls.project.enable({ emitEvent: false });
      }
    });

    // Pre-populate when a projectId + projectName are provided (e.g., from route context)
    effect(() => {
      const id = this.projectId();
      const name = this.projectName();
      this._touched = false;
      this.form.markAsPristine();
      if (id && name) {
        this.form.patchValue({ project: { id, name } }, { emitEvent: false });
        this.valueChange.emit({
          projectId: id,
          project: { id, name, color: '' },
        });
        this.validityChange.emit(this.form.valid);
      }
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      const assoc = value.project ?? null;
      this.valueChange.emit({
        projectId: assoc?.id ?? null,
        project: assoc ? { id: assoc.id, name: assoc.name, color: '' } : null,
      });
      this.validityChange.emit(this.form.valid);
    });

    this.form.valueChanges
      .pipe(
        filter(() => this.form.dirty),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        if (!this._touched) {
          this._touched = true;
          this.touched.emit();
        }
      });
  }

  markAllAsTouched(): void {
    this.form.markAllAsTouched();
    this.validityChange.emit(this.form.valid);
  }
}
