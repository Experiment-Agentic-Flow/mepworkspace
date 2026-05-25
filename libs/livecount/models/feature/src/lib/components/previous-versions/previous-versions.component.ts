import { Component, computed, effect, inject, input } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Model3D, UpdateModelVersionFieldRequest } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-previous-versions',
  templateUrl: './previous-versions.component.html',
  styleUrls: ['./previous-versions.component.scss'],
  imports: [TranslocoLocaleModule, ReactiveFormsModule, TranslocoModule],
})
export class PreviousVersionsComponent {
  private readonly translocoService = inject(TranslocoService);
  private readonly modelsFacade = inject(ModelsFacade);

  readonly model = input.required<Model3D>();
  readonly activeLang = this.translocoService.getActiveLang();

  readonly versionsFormArray = new FormArray<FormGroup>([]);

  readonly previousVersions = computed(() => {
    const current = this.model();
    if (!current) return [];

    return current.versions
      .map((version) => ({
        ...version,
        modelId: current.id,
        estimateId: current.estimateId,
      }))
      .sort((a, b) => b.versionNumber - a.versionNumber);
  });

  constructor() {
    effect(() => {
      const versions = this.previousVersions();
      this.versionsFormArray.clear({ emitEvent: false });
      versions.forEach((version) => {
        this.versionsFormArray.push(
          new FormGroup({
            name: new FormControl(version.name, [Validators.required, Validators.maxLength(250)]),
            versionText: new FormControl(version.versionText ?? ''),
          }),
          { emitEvent: false }
        );
      });
    });
  }

  getNameControl(i: number): FormControl {
    return this.versionsFormArray.at(i).get('name') as FormControl;
  }

  getVersionTextControl(i: number): FormControl {
    return this.versionsFormArray.at(i).get('versionText') as FormControl;
  }

  onNameBlur(event: FocusEvent, i: number): void {
    const control = this.getNameControl(i);
    control.markAsTouched();
    if (control.invalid) {
      setTimeout(() => (event.target as HTMLInputElement).focus(), 0);
      return;
    }
    if (control.value !== this.previousVersions()[i].name) {
      this.dispatchUpdate(i, 'name', control.value);
    }
  }

  onNameKeydown(event: KeyboardEvent, i: number): void {
    const control = this.getNameControl(i);
    control.markAsTouched();
    if (control.invalid) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.key === 'Enter') {
      (event.target as HTMLInputElement).blur();
    }
  }

  onVersionTextBlur(i: number): void {
    const control = this.getVersionTextControl(i);
    const originalValue = this.previousVersions()[i].versionText;
    if (!control.value) {
      control.setValue(originalValue ?? '', { emitEvent: false });
      return;
    }
    if (control.value !== originalValue) {
      this.dispatchUpdate(i, 'versionText', control.value);
    }
  }

  onVersionTextKeydown(event: KeyboardEvent, i: number): void {
    if (event.key === 'Enter') {
      (event.target as HTMLInputElement).blur();
    }
  }

  private dispatchUpdate(i: number, fieldName: string, updatedValue: string): void {
    const version = this.previousVersions()[i];
    const request: UpdateModelVersionFieldRequest = {
      modelId: version.modelId,
      fieldName,
      updatedValue,
      versionNumber: version.versionNumber,
    };
    this.modelsFacade.updateModelVersionField(request);
  }
}
