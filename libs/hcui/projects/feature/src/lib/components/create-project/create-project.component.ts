import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';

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

  onShown() {
    this.isFormSubmitted = false;
    this.projectNameInput.nativeElement.focus();
  }
}
