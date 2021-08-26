import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Project } from '../../../../../model/src/lib/models/project';

@Component({
  selector: 'mep-manage-project',
  templateUrl: './manage-project.component.html',
  styleUrls: ['./manage-project.component.scss'],
})
export class ManageProjectComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Input() isNewProject: boolean;
  @Input() projectData: Project;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('projectName') projectNameInput: ElementRef;

  projectForm: FormGroup;
  isFormSubmitted: boolean = false;

  constructor(private formBuilder: FormBuilder) {}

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
    this.isFormSubmitted = false;
    this.closePopUp();
  }

  closePopUp() {
    this.close.emit(false);
    this.projectForm.reset();
  }

  setEditValues() {
    this.projectForm = this.formBuilder.group({
      id: [this.projectData?.id],
      projectName: [this.projectData?.name ?? '', [this.whitespaceValidator]],
      projectDescription: [this.projectData?.description],
      startDate: [this.projectData?.startDate],
      endDate: [this.projectData?.endDate],
    });
  }

  onShown() {
    if(!this.isNewProject) {
      this.setEditValues();
    }

    this.isFormSubmitted = false;
    this.projectNameInput.nativeElement.focus();
  }
}
