import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';

@Component({
  selector: 'mep-create-custom-item-extended-detail',
  templateUrl: './create-custom-item-extended-detail.component.html',
  styleUrls: ['./create-custom-item-extended-detail.component.scss'],
})
export class CreateCustomItemExtendedDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  private unsubscribe$ = new Subject<void>();
  readonly withoutEmit = { emitEvent: false };

  constructor(
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade
  ) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.updateFormOnTakeoffChange();
    this.updateTakeoffOnFormChange();
  }

  private updateFormOnTakeoffChange() {
    this.sharedTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((takeoff) => {
        this.takeoffForm.controls.itemType.setValue(takeoff.itemType, this.withoutEmit);
        this.takeoffForm.controls.manufacturer.setValue(takeoff.manufacturer, this.withoutEmit);
      });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('itemType', new FormControl('', []));
    this.takeoffForm.addControl('sizeDimensions', new FormControl<string[]>([], []));
    this.takeoffForm.addControl('manufacturer', new FormControl('', []));
  }

  private updateTakeoffOnFormChange() {
    this.takeoffForm.controls.itemType.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((itemType) => {
      this.sharedTakeoffFacade.updateTakeoffItemType(itemType);
    });

    this.takeoffForm.controls.sizeDimensions.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((sizeDimensions) => {
        this.customItemsTakeoffFacade.updateSizeDimensions(sizeDimensions);
      });

    this.takeoffForm.controls.manufacturer.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((manufacturer) => {
      this.sharedTakeoffFacade.updateTakeoffManufacturer(manufacturer);
      
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
