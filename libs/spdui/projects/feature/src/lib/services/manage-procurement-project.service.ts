import { Injectable } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ProcurementProject } from '@hcworkspace/spdui/projects/model';

@Injectable({
  providedIn: 'root',
})
export class ManageProcurementProjectService {
  projectForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private datePipe: DatePipe
  ) {}

  createProjectForm(): FormGroup {
    this.projectForm = this.formBuilder.group({
      id: [],
      projectName: ['', [this.whitespaceValidator]],
      projectDescription: [],
      startDate: [],
      endDate: [],
      projectUsers: [],
      projectAddress: [],
      estimator: [],
      projectManager: [],
      internalProjectId: [],
      accountProjectId: [],
      erpJobCode: [],
    });

    return this.projectForm;
  }

  getProjectForm(): FormGroup {
    return this.projectForm;
  }

  getFormattedDate(date: any) {
    // If the date contains the time information, it will be truncated by the Trimble Connect backend service
    // This leads to situations where users on timezone > 0 might enter 10/01/2022, but end up with 09/30/2022
    // The date can be provided by the date box control in several types (including Date or string). The assumption is that if it is a string
    // then it will have the correct format (e.g. 2022-10-01, with no time information), but if it is a Date, we have to ignore ourselves the time information and
    // return the actual date set by the user.
    // See MEPCSF-215 for additional information
    //
    // The objective is to convert the date to the yyyy-mm-dd format, which is compatible with Trimble Connect
    if (date === undefined || date === null) {
      return null;
    }

    return typeof date === 'object' ? this.datePipe.transform(date, 'yyyy-MM-dd') : date;
  }

  getProjectFromForm(licenseId: string, projectForm: FormGroup) {
    return {
      id: projectForm.value.id,
      name: projectForm.value.projectName,
      description: projectForm.value.projectDescription,
      startDate: this.getFormattedDate(projectForm.value.startDate), // The expectation is that this object is Date or undefined
      endDate: this.getFormattedDate(projectForm.value.endDate), // The expectation is that this object is Date or undefined
      licenseId,
      address: { text: projectForm.value.projectAddress ?? null, geometry: null },
      procurement: {
        estimator: projectForm.value.estimator ?? '',
        projectManager: projectForm.value.projectManager ?? '',
        internalProjectId: projectForm.value.internalProjectId ?? '',
        accountProjectId: projectForm.value.accountProjectId ?? '',
        suppliers: [],
        erpJobCode: projectForm.value.erpJobCode ?? '',
      },
    };
  }

  patchFormValue(projectForm: FormGroup, projectData: ProcurementProject, userEmails: string[]) {
    projectForm.patchValue({
      id: projectData?.id,
      projectName: projectData?.name ?? '',
      projectDescription: projectData?.description ?? '',
      startDate: this.getFormattedDate(projectData?.startDate), // The expectation is that this object is string or undefined
      endDate: this.getFormattedDate(projectData?.endDate), // The expectation is that this object is string or undefined
      projectUsers: userEmails,
      projectAddress: projectData?.address?.text ?? null,
      estimator: projectData?.procurement?.estimator ?? null,
      projectManager: projectData?.procurement?.projectManager ?? null,
      internalProjectId: projectData?.procurement?.internalProjectId ?? null,
      accountProjectId: projectData?.procurement?.accountProjectId ?? null,
      suppliers: projectData?.procurement?.suppliers ?? [],
      erpJobCode: projectData?.procurement?.erpJobCode ?? null,
    });
  }

  whitespaceValidator(control: AbstractControl) {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty ? { whitespace: true } : null;
  }
}
