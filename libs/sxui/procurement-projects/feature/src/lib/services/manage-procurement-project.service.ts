import { Injectable } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ProcurementProject } from '@hcworkspace/sxui/procurement-projects/model';

@Injectable({
  providedIn: 'root',
})
export class ManageProcurementProjectService {
  projectForm: FormGroup;

  constructor(private formBuilder: FormBuilder) {}

  createProjectForm(): FormGroup {
    this.projectForm = this.formBuilder.group({
      id: [],
      projectName: ['', [this.whitespaceValidator, this.projectNameValidator]],
      projectDescription: [],
      startDate: [],
      endDate: [null , [this.endDateAfterStartDateValidator.bind(this)]],
      projectUsers: [],
      projectAddress: [],
      estimator: [],
      projectManager: [],
      internalProjectId: [],
      accountProjectId: [],
      erpJobCode: []
    });

    return this.projectForm;
  }

  getProjectForm(): FormGroup {
    return this.projectForm;
  }

  getProjectFromForm(licenseId: string, projectForm: FormGroup, addressUuid: string) {
    return {
      id: projectForm.value.id,
      name: projectForm.value.projectName,
      description: projectForm.value.projectDescription,
      startDate: projectForm.value.startDate,
      endDate: projectForm.value.endDate,
      licenseId,
      address: { text: addressUuid ?? null, geometry: null },
      procurement: {
        estimator: projectForm.value.estimator ?? '',
        projectManager: projectForm.value.projectManager ?? '',
        internalProjectId: projectForm.value.internalProjectId ?? '',
        accountProjectId: projectForm.value.accountProjectId ?? '',
        suppliers: [],
        erpJobCode: projectForm.value.erpJobCode ?? ''
      },
    };
  }

  patchFormValue(projectForm: FormGroup, projectData: ProcurementProject, userEmails: string[]) {
    projectForm.patchValue({
      id: projectData?.id,
      projectName: projectData?.name ?? '',
      projectDescription: projectData?.description ?? '',
      startDate: projectData?.startDate ?? null,
      endDate: projectData?.endDate ?? null,
      projectUsers: userEmails,
      projectAddress: projectData?.address?.text ?? null,
      estimator: projectData?.procurement?.estimator ?? null,
      projectManager: projectData?.procurement?.projectManager ?? null,
      internalProjectId: projectData?.procurement?.internalProjectId ?? null,
      accountProjectId: projectData?.procurement?.accountProjectId ?? null,
      suppliers: projectData?.procurement?.suppliers ?? [],
      erpJobCode: projectData?.procurement?.erpJobCode ?? null
    });
  }

  whitespaceValidator(control: AbstractControl) {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty ? { whitespace: true } : null;
  }

  endDateAfterStartDateValidator(control: AbstractControl) {
    const value = control?.value;
    if (!value) {
      return null;
    }

    const startDateValue = this.projectForm?.get('startDate').value;
    if (!startDateValue) {
      return null;
    }

    if (startDateValue && value && new Date(startDateValue) <= new Date(value)) {
      return null;
    }

    return { invalidEndDate: true };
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
