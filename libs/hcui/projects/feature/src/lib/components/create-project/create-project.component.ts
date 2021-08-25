import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ProjectsFacade } from  '@hcworkspace/hcui/projects/data-access';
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

    const project = {
      id:"",
      name: this.projectForm.value.name,
      description: this.projectForm.value.projectDescription,


      
    }

    //this.projectsFacade.createProject(project);
    this.isFormSubmitted = false;
    this.closePopUp();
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
