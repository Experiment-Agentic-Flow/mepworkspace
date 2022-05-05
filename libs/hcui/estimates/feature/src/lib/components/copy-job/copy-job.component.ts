import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-copy-job',
  templateUrl: './copy-job.component.html',
  styleUrls: ['./copy-job.component.scss']
})
export class CopyJobComponent implements OnInit {
  copyJobForm: FormGroup;

  @Input() isPopupVisible;
  @Output() close = new EventEmitter();

  constructor(private formBuilder: FormBuilder) { }

  public get copyJobName() {
    return this.copyJobForm.get('copyJobName') || null;
  }

  ngOnInit(): void {
    this.copyJobForm = this.formBuilder.group({
      copyJobCopyDrawings: [],
      copyJobCopyAnnotations: [],
      copyJobName: [null, Validators.required],
    });
  }

  closePopup(){
    this.close.emit();
  }

  onSubmit() {
    if(this.copyJobForm.valid) {
      this.close.emit();
    }
    this.copyJobName.markAsTouched();
  }

  onShowing() {
    this.copyJobForm.reset();
  }
}
