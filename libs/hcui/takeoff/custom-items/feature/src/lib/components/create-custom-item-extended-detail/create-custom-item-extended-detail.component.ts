import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

@Component({
  selector: 'mep-create-custom-item-extended-detail',
  templateUrl: './create-custom-item-extended-detail.component.html',
  styleUrls: ['./create-custom-item-extended-detail.component.scss'],
})
export class CreateCustomItemExtendedDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  private unsubscribe$ = new Subject<void>();

  constructor(private customItemsTakeoffFacade: CustomItemsTakeoffFacade) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.updateTakeoffOnFormChange();
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('sizeDimensions', new FormControl<string[]>([], []));
  }

  private updateTakeoffOnFormChange() {
    this.takeoffForm.controls.sizeDimensions.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((sizeDimensions) => {
      this.customItemsTakeoffFacade.updateSizeDimensions(sizeDimensions);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
