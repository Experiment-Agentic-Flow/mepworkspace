import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CopyJobRequest } from '@hcworkspace/livecount/jobs/data-access';

@Component({
  selector: 'mep-copy-job',
  templateUrl: './copy-job.component.html',
  styleUrls: ['./copy-job.component.scss']
})
export class CopyJobComponent implements OnInit {
  copyJobForm: FormGroup;

  @Input("visible") isVisible;
  @Output() cancel = new EventEmitter();
  @Output() submit = new EventEmitter<CopyJobRequest>();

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

  onCancel(){
    this.isVisible = false;
    this.cancel.emit();
    
  }

  onSubmit() {
    if(this.copyJobForm.valid) {
      const copyJobRequest: CopyJobRequest = {
        copyAnnotations: this.copyJobForm.value.copyJobCopyAnnotations,
        copyDrawings: this.copyJobForm.value.copyJobCopyDrawings,
        newJobName: this.copyJobForm.value.copyJobName,
        oldJobId: ""
      }
      this.submit.emit(copyJobRequest);
    }
    this.copyJobName.markAsTouched();
  }

  onShowing() {
    this.copyJobForm.reset();
  }
}
