import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-duplicate-estimate',
  templateUrl: './duplicate-estimate.component.html',
  styleUrls: ['./duplicate-estimate.component.scss'],
})
export class DuplicateEstimateComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Input() estimateId: string;

  @Output() close: EventEmitter<boolean> = new EventEmitter();

  duplicateEstimateForm: FormGroup;
  unsubscribe$ = new Subject();

  constructor(private formBuilder: FormBuilder, private estimateFacade: HcuiEstimatesFacade) {}

  ngOnInit() {
    this.duplicateEstimateForm = this.formBuilder.group({
      id: [],
    });

    this.estimateFacade.duplicateEstimateInformation$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((duplicateEstimateInformation) => !!duplicateEstimateInformation?.success)
      )
      .subscribe(() => {
        this.isPopUpVisible = false;
        this.close.emit();
      });
  }

  closePopUp() {
    this.close.emit(false);
    this.isPopUpVisible = false;
  }

  onSubmit() {
    this.estimateFacade.duplicateEstimate(this.estimateId, false);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
