import { TypicalItemsComponent } from './../typical-items/typical-items.component';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { featureScopeFactory } from '../transloco.scope';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { Observable, Subject, filter, of, take, takeUntil } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { TypicalsWorkBreakdownQuantityComponent } from '../work-breakdown-quantity/work-breakdown-quantity.component';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TypicalsFacade } from '@hcworkspace/hcui/typicals/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'manage-typicals',
  templateUrl: './manage-typicals.component.html',
  styleUrl: './manage-typicals.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    DxPopupModule,
    TranslocoDirective,
    DxTooltipModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
    NgxTrimDirectiveModule,
    TypicalsWorkBreakdownQuantityComponent,
    TypicalItemsComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ManageTypicalsComponent implements OnInit, OnDestroy {
  TYPICALS_OUTLET_NAME = 'aux';

  private readonly unsubscribe$ = new Subject<void>();

  isEditTypicals: boolean;
  @Output() closeManageTypicalsPopUp: EventEmitter<boolean> = new EventEmitter();

  isOnSubmit = false;
  errorKey: string = null;
  isSpinnerVisible$: Observable<boolean>;
  manageTypicalsForm: FormGroup = new FormGroup({});
  estimateId: string;
  trimOption: string;
  typicalExists: boolean;
  selectedTypical: { id: string; name: string };
  items: EstimateLineItem[] = [];

  get typicalName() {
    return this.manageTypicalsForm.get('typicalsName') || null;
  }

  public get showErrorForWhitespaceInvalidTypicalsName() {
    return !this.typicalName.valid && this.typicalName.errors?.required && this.isOnSubmit;
  }

  public get showErrorForUniqueTypicalsName() {
    return this.typicalName.errors?.notUniqueName && this.isOnSubmit;
  }

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private typicalsFacade: TypicalsFacade,
    private estimatesApi: EstimatesApi,
    private estimateTakeoffApi: EstimateTakeoffApi
  ) {
    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId) => {
      this.estimateId = selectedEstimateId;
    });

    this.estimateTakeoffApi.selectedTypical$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedTypical) => {
      this.selectedTypical = selectedTypical;
    });
  }

  ngOnInit(): void {
    this.isSpinnerVisible$ = of(false);

    this.typicalsFacade.isExistingTypical$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((typicalExist) => typicalExist != null)
      )
      .subscribe((typicalExists) => {
        this.typicalExists = typicalExists;

        if (!typicalExists && !this.isEditTypicals) {
          this.isSpinnerVisible$ = of(true);
          const createTypicalRequest = {
            estimateId: this.estimateId,
            name: this.typicalName?.value,
          };
          this.typicalsFacade.createTypical(createTypicalRequest);
        } else {
          this.typicalName?.setErrors({ notUniqueName: true });
        }
      });

    this.manageTypicalsForm = new FormGroup({
      typicalsName: new FormControl('', {
        validators: Validators.required,
        asyncValidators: this.typicalsNameUniqueValidator.bind(this),
        updateOn: 'submit',
      }),
    });

    this.isEditTypicals = this.route.snapshot.queryParamMap.get('isEditTypicals') === 'true' ? true : false;

    if (this.isEditTypicals) {
      this.items = []; // will be loaded from api based on selected typical id
      this.manageTypicalsForm.get('typicalsName').setValue(this.selectedTypical.name);
    } else {
      this.estimateTakeoffApi.selectedItems$.pipe(take(1)).subscribe((items) => {
        this.items = items;
      });
    }

    this.manageTypicalsForm.controls.typicalsName.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.manageTypicalsForm.controls.typicalsName.clearAsyncValidators();
    });

    this.typicalsFacade.isTypicalSuccessfullyCreated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isTypicalCreated) => {
        if (isTypicalCreated) {
          this.isSpinnerVisible$ = of(false);
          this.closePopUp();
        }
      });

      this.typicalsFacade.isTypicalSuccessfullyUpdated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isTypicalUpdated) => {
        if (isTypicalUpdated) {
          this.isSpinnerVisible$ = of(false);
          this.closePopUp();
        }
      });
  }

  typicalsNameUniqueValidator(control: AbstractControl) {
    return this.typicalExists ? of({ notUniqueName: true }) : of(null);
  }

  closePopUp() {
    this.closeManageTypicalsPopUp.emit(false);
    this.manageTypicalsForm.reset();
    this.typicalsFacade.resetTypicalCreated();

    //remove outlet route
    const outlets = {};
    outlets[this.TYPICALS_OUTLET_NAME] = null;
    this.router.navigate([{ outlets: outlets }]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onPopupHiding() {
    this.closePopUp();
    this.errorKey = null;
  }

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.manageTypicalsForm.valid) {
      if(!this.isEditTypicals) {
        this.typicalsFacade.isExistingTypical({ estimateId: this.estimateId, name: this.typicalName?.value });
      } else {
        this.isSpinnerVisible$ = of(true);

        const editTypicalRequest = {
          estimateId: this.estimateId,
          name: this.typicalName?.value,
        };

        this.typicalsFacade.editTypical(editTypicalRequest);
      }
    }
  }
}
