import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  CustomItemValidationService,
  CustomItemsTakeoffFacade,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Observable, Subject, of } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-create-custom-item-detail',
  templateUrl: './create-custom-item-detail.component.html',
  styleUrls: ['./create-custom-item-detail.component.scss'],
})
export class CreateCustomItemDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  @Input() isAutoFittingsEnabled = false;

  private estimationId: string = null;
  private validationErrorState;
  private unsubscribe$ = new Subject<void>();
  readonly withoutEmit = { emitEvent: false };

  constructor(
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade,
    private customItemValidationService: CustomItemValidationService,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((estimationId) => {
      this.estimationId = estimationId;
    });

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

    this.setUniqueDescriptionSizeValidator(this.takeoffForm.controls.description);
    this.setUniqueDescriptionSizeValidator(this.takeoffForm.controls.sizeDimensions);
  }

  private setUniqueDescriptionSizeValidator(control: AbstractControl) {
    control.addAsyncValidators(
      this.isUniqueItemDescriptionSizePair(this.takeoffForm, this.customItemValidationService, this.estimationId)
    );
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

  private isUniqueItemDescriptionSizePair(
    form: FormGroup,
    validationService: CustomItemValidationService,
    estimateId: string
  ): AsyncValidatorFn {
    return (): Observable<ValidationErrors | null> => {
      form.controls.description.setErrors(null);
      form.controls.sizeDimensions.setErrors(null);

      const description = form.controls.description.value;
      const sizeString = form.controls.sizeDimensions.value.filter(Boolean).join('x');

      if (description === '' || sizeString === '') {
        return of(null);
      }

      return validationService.customItemExists('_', estimateId, description, sizeString).pipe(
        map((result: boolean) => {
          this.validationErrorState = result ? { notUniqueDescriptionSize: true } : null;
          return this.validationErrorState;
        })
      );
    };
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
