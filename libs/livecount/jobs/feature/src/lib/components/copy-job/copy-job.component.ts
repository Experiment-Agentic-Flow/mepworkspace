import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CopyJobRequest, LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-copy-job',
  templateUrl: './copy-job.component.html',
  styleUrls: ['./copy-job.component.scss'],
  standalone: false
})
export class CopyJobComponent implements OnInit {
  copyJobForm: FormGroup;
  copyJobInProgress: boolean;
  unsubscribe$ = new Subject<void>();

  @Input() isVisible;
  @Input() selectedEstimate: Estimate;
  @Output() close = new EventEmitter<boolean>();

  constructor(private formBuilder: FormBuilder, private jobsFacade: LivecountJobsFacade) {}

  public get copyJobName() {
    return this.copyJobForm.get('copyJobName');
  }

  ngOnInit(): void {
    this.copyJobForm = this.formBuilder.group({
      copyJobCopyDrawings: [],
      copyJobCopyAnnotations: [],
      copyJobName: [null, Validators.required],
    });

    this.jobsFacade.copyJobResult$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      //Left in so administrators can see the copy job results returned
      console.log(result);
      this.copyJobInProgress = false;
      this.isVisible = false;
      this.close.emit(result);
    });

    this.jobsFacade.copyJobError$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      //Left in so administrators can see the copy job errors returned
      console.log(result);
      this.copyJobInProgress = false;
      this.isVisible = false;
      this.close.emit(null);
    });
  }

  onCancel() {
    this.close.emit(false);
    this.isVisible = false;
  }

  onSubmit() {
    if (this.copyJobForm.valid) {
      const copyJobRequest: CopyJobRequest = {
        copyAnnotations: this.copyJobForm.value.copyJobCopyAnnotations || false,
        copyDrawings: this.copyJobForm.value.copyJobCopyDrawings || false,
        newJobName: this.copyJobForm.value.copyJobName,
        oldJobId: this.selectedEstimate.id,
      };

      this.copyJobInProgress = true;

      this.jobsFacade.copyJob(copyJobRequest);
    }
    this.copyJobName.markAsTouched();
  }

  onShowing() {
    this.copyJobForm.reset();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
