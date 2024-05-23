import { Injectable } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ProjectModel } from '@hcworkspace/shared/platform/projects/model';

@Injectable({
  providedIn: 'root',
})
export class ManageProjectService {
  projectForm: FormGroup;

  constructor(private formBuilder: FormBuilder) {}

  createProjectForm(): FormGroup {
    this.projectForm = this.formBuilder.group({
      id: [],
      projectName: ['', [this.whitespaceValidator, this.projectNameValidator]],
      projectDescription: [],
      startDate: [],
      endDate: [],
      projectUsers: [],
    });

    return this.projectForm;
  }

  getProjectForm(): FormGroup {
    return this.projectForm;
  }

  getProjectFromForm(licenseId: string, projectForm: FormGroup, addressUuid: string): ProjectModel {
    return {
      id: projectForm.value.id,
      name: projectForm.value.projectName,
      description: projectForm.value.projectDescription,
      startDate: projectForm.value.startDate,
      endDate: projectForm.value.endDate,
      licenseId: licenseId,
    };
  }

  patchFormValue(projectForm: FormGroup, projectData: ProjectModel, userEmails: string[]) {
    projectForm.patchValue({
      id: projectData?.id,
      projectName: projectData?.name ?? '',
      projectDescription: projectData?.description ?? '',
      startDate: projectData?.startDate ?? null,
      endDate: projectData?.endDate ?? null,
      projectUsers: userEmails,
    });
  }

  whitespaceValidator(control: AbstractControl) {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty ? { whitespace: true } : null;
  }

   private projectNameValidator(control: AbstractControl) {
    const controlValue = (control?.value?.toString() || '').trim();
    const isWhitespace = controlValue.length === 0;
    const hasInvalidCharacters = /[/:*?"<>|]/.test(controlValue);

    if (!isWhitespace && hasInvalidCharacters) {
      return { invalidProjectName: true };
    }

    return null;
  }
}
