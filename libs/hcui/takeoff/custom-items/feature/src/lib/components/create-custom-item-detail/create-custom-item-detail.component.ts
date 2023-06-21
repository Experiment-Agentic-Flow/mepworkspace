import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-create-custom-item-detail',
  templateUrl: './create-custom-item-detail.component.html',
  styleUrls: ['./create-custom-item-detail.component.scss'],
})
export class CreateCustomItemDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  @Input() isAutoFittingsEnabled = false;

  private unsubscribe$ = new Subject<void>();
  readonly withoutEmit = { emitEvent: false };

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade,  private customItemsTakeoffFacade: CustomItemsTakeoffFacade) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.updateFormOnTakeoffChange();
    this.updateTakeoffOnFormEdit();
  }

  private updateFormOnTakeoffChange() {
    this.sharedTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((takeoff) => {
        this.takeoffForm.controls.description.setValue(takeoff.description, this.withoutEmit);
        this.takeoffForm.controls.catalogNumber.setValue(takeoff.catalogNumber, this.withoutEmit);
        this.takeoffForm.controls.itemType.setValue(takeoff.itemType, this.withoutEmit);
        this.takeoffForm.controls.manufacturer.setValue(takeoff.manufacturer, this.withoutEmit);
      });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('description', new FormControl('', [Validators.required]));
    this.takeoffForm.addControl('catalogNumber', new FormControl('', []));
    this.takeoffForm.addControl('itemType', new FormControl('', []));
    this.takeoffForm.addControl('sizeDimensions', new FormControl<string[]>([], []));
    this.takeoffForm.addControl('manufacturer', new FormControl('', []));
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((description) => {
      this.sharedTakeoffFacade.updateTakeoffDescription(description);
    });

    this.takeoffForm.controls.catalogNumber.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((catalogNumber) => {
        this.sharedTakeoffFacade.updateTakeoffCatalogNumber(catalogNumber);
      });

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
