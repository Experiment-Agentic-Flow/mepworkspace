import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-create-project',
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.scss']
})
export class CreateProjectComponent implements OnInit {

  @Input() isPopUpVisible: boolean;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('projectName') projectNameInput: ElementRef;

  projectForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder
  ) {
  }

  ngOnInit(): void {
    this.projectForm = this.formBuilder.group({
      id: [],
      projectName: [],
      projectDescription: [],
      startDate: [],
      endDate: [],
    });

  }

  submitForm(event) {
    if(event.key === "Enter" && event.target.id !== "projectDescription") {
      // change to match submit logic once implemented
      this.closePopUp();
    }
  }

  closePopUp() {
    this.close.emit(false);
    this.projectForm.reset();
  }

  onShown() {
    this.projectNameInput.nativeElement.focus();
  }

}
