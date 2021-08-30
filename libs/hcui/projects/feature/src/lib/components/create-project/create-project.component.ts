import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ProjectsFacade } from  '@hcworkspace/hcui/projects/data-access';
import { ProjectStatus } from 'libs/hcui/projects/data-access/src/lib/+state/projects.selectors';
import { filter, map } from 'rxjs/operators';
import { Project } from 'trimble-connect-sdk';

@Component({
  selector: 'mep-create-project',
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.scss'],
})
export class CreateProjectComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('projectName') projectNameInput: ElementRef;

  projectForm: FormGroup;
  isFormSubmitted: boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private projectsFacade: ProjectsFacade
    ) {}

  ngOnInit() {
    this.projectForm = this.formBuilder.group({
      id: [],
      projectName: ['', [this.whitespaceValidator]],
      projectDescription: [],
      startDate: [],
      endDate: [],
    });
  }

  invalidProjectName() {
    const nameControl = this.projectForm.get('projectName');
    return nameControl.invalid && this.isFormSubmitted;
  }

  whitespaceValidator = (control: AbstractControl) => {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty ? { whitespace: true } : null;
  };

  onSubmit(event) {
    this.isFormSubmitted = true;
    if (this.projectForm.invalid) {
      return;
    }

    this.projectsFacade.connectLicenseId$.subscribe(licenseId => {
      const project = {        
        name: this.projectForm.value.projectName,
        description: this.projectForm.value.projectDescription,
        startDate: this.projectForm.value.startDate <= this.projectForm.value.endDate ? this.projectForm.value.startDate : undefined,
        endDate: this.projectForm.value.endDate,
        licenseId: licenseId
      }

      this.projectsFacade.createProject(project);

    })

    this.projectsFacade.createProjectStatus$.pipe(
      filter(status => status === ProjectStatus.CreateProjectSuccess))
      .subscribe(_ => {
        this.isFormSubmitted = false;
        this.closePopUp();
      });
  }

  closePopUp() {
    this.close.emit(false);
    this.projectForm.reset();
  }

  onShown() {
    this.isFormSubmitted = false;
    this.projectNameInput.nativeElement.focus();
  }
}
