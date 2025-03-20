import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import {
  CreateCustomItemDetailFacade,
  CustomItemValidationService
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { of, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-create-custom-item-detail',
  templateUrl: './create-custom-item-detail.component.html',
  styleUrls: ['./create-custom-item-detail.component.scss'],
  providers: [CreateCustomItemDetailFacade],
  standalone: false
})
export class CreateCustomItemDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;

  private estimateId: string = null;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private coreTakeoffFacade: CoreTakeoffFacade,
    private createCustomItemDetailFacade: CreateCustomItemDetailFacade,
    private customItemValidationService: CustomItemValidationService,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((estimateId) => {
      this.estimateId = estimateId;
    });

    this.setupTakeoffForm();
    this.updateTakeoffOnFormEdit();
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('description', new FormControl('', []));
    this.takeoffForm.addControl('catalogNumber', new FormControl(''));
    this.takeoffForm.addControl('itemType', new FormControl('', []));
    this.takeoffForm.addControl('sizeDimensions', new FormControl<string[]>([]));
    this.takeoffForm.addControl('manufacturer', new FormControl(''));

    this.takeoffForm.controls.description.addAsyncValidators(this.itemUniqueAsyncValidator.bind(this));

    this.takeoffForm.controls.sizeDimensions.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.takeoffForm.controls.description.updateValueAndValidity();
    });
  }

  private itemUniqueAsyncValidator(control: AbstractControl) {
    if (control.dirty) {
      const description = this.takeoffForm.controls.description.value;
      const sizeString = this.takeoffForm.controls.sizeDimensions.value.filter(Boolean).join('x');

      return this.customItemValidationService
        .customItemExists('_', this.estimateId, description, sizeString)
        .pipe(map((result: boolean) => (result ? { notUniqueDescriptionSize: true } : null)));
    }
    return of(null);
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((description) => {
      this.coreTakeoffFacade.descriptionUpdated(description);
    });

    this.takeoffForm.controls.catalogNumber.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((catalogNumber) => {
        this.coreTakeoffFacade.catalogNumberUpdated(catalogNumber);
      });

    this.takeoffForm.controls.itemType.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((itemType) => {
      this.coreTakeoffFacade.itemTypeUpdated(itemType);
    });

    this.takeoffForm.controls.sizeDimensions.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((sizeDimensions) => {
        this.createCustomItemDetailFacade.updateSizeDimensions(sizeDimensions);
      });

    this.takeoffForm.controls.manufacturer.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((manufacturer) => {
      this.coreTakeoffFacade.manufacturerUpdated(manufacturer);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
