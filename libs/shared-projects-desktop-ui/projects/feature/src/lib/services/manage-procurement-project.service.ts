import { Injectable } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ProcurementProject } from '@hcworkspace/shared-projects-desktop-ui/projects/model';

@Injectable({
  providedIn: 'root',
})
export class ManageProcurementProjectService {
  projectForm: FormGroup;

  constructor(private formBuilder: FormBuilder) {}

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
    // Implementation - TODO - awaiting feedback on the PR
    // 1. Is this the best place to handle the formatting? It should be as close as possible to the control, but I don't know how to handle it there
    // 2. If we use this approach, what implementation is best to use?
    //
    // The objective is to convert the date to the yyyy-mm-dd format, which is compatible with Trimble Connect
    // As a solution, we can reuse the built-in toLocaleDateString with a locale that matches the desired goal.
    // The Canadian official format matches the goal. 
    // Other options are: use DatePipe, use moment library, use Date.toISOstring (with an offset for the timezone)
    // Alternative
    //return typeof date === 'object' ? this.datepipe.transform(date, 'yyyy-MM-dd') : date;
    return typeof date === 'object' ? date.toLocaleDateString('en-CA') : date;
  }

  getProjectFromForm(licenseId: string, projectForm: FormGroup) {
    return {
      id: projectForm.value.id,
      name: projectForm.value.projectName,
      description: projectForm.value.projectDescription,
      startDate: this.getFormattedDate(projectForm.value.startDate),
      endDate: this.getFormattedDate(projectForm.value.endDate),
      licenseId,
      address: { text: projectForm.value.projectAddress ?? null, geometry: null },
      procurement: {
        estimator: projectForm.value.estimator ?? '',
        projectManager: projectForm.value.projectManager ?? '',
        internalProjectId: projectForm.value.internalProjectId ?? '',
        accountProjectId: projectForm.value.accountProjectId ?? '',
        suppliers: [],
      },
    };
  }

  patchFormValue(projectForm: FormGroup, projectData: ProcurementProject, userEmails: string[]) {
    projectForm.patchValue({
      id: projectData?.id,
      projectName: projectData?.name ?? '',
      projectDescription: projectData?.description ?? '',
      // TODO Awaiting feedback on the PR - is if fine or call getFormattedValue for consistency (with the null change)
      startDate: projectData?.startDate ?? null, // Formatting the date is not necessary since it will always be a string if not undefined
      endDate: projectData?.endDate ?? null, // Formatting the date is not necessary since it will always be a string if not undefined
      projectUsers: userEmails,
      projectAddress: projectData?.address?.text ?? null,
      estimator: projectData?.procurement?.estimator ?? null,
      projectManager: projectData?.procurement?.projectManager ?? null,
      internalProjectId: projectData?.procurement?.internalProjectId ?? null,
      accountProjectId: projectData?.procurement?.accountProjectId ?? null,
      suppliers: projectData?.procurement?.suppliers ?? [],
    });
  }

  whitespaceValidator(control: AbstractControl) {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty ? { whitespace: true } : null;
  }
}
