import { TypicalItemsComponent } from './../typical-items/typical-items.component';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { featureScopeFactory } from '../transloco.scope';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { Observable, Subject, filter, map, of, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { TypicalsWorkBreakdownQuantityComponent } from '../work-breakdown-quantity/work-breakdown-quantity.component';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TypicalItemValidationService, TypicalsFacade } from '@hcworkspace/hcui/typicals/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';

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
export class ManageTypicalsComponent implements OnInit, OnDestroy, OnChanges {
  TYPICALS_OUTLET_NAME = 'aux';

  private readonly unsubscribe$ = new Subject<void>();

  @Input() isEditTypicals: boolean;
  @Output() closeManageTypicalsPopUp: EventEmitter<boolean> = new EventEmitter();
  @Output() typicalsCreated: EventEmitter<any> = new EventEmitter();
  @Output() typicalsEdited: EventEmitter<any> = new EventEmitter();

  isOnSubmit = false;
  errorKey: string = null;
  isSpinnerVisible$: Observable<boolean>;
  isDisabledSaveButton = false;
  manageTypicalsForm: FormGroup;
  estimateId: string;
  trimOption: string;
  typicalExists: boolean;

  constructor(private router: Router, private typicalsFacade: TypicalsFacade, private estimatesApi: EstimatesApi,
    private typicalsItemValidationService: TypicalItemValidationService) {
    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId) => {
      this.estimateId = selectedEstimateId;
    });
  }

  ngOnInit(): void {
    this.isSpinnerVisible$ = of(false);

    this.typicalsFacade.typicalItemExists$.pipe(
      takeUntil(this.unsubscribe$),
      filter(typicalExist => typicalExist != null),
      ).subscribe((typicalExists) => {
      this.typicalExists = typicalExists;
      console.log(this.typicalExists, 'typicalExists');

      if(!typicalExists) {
        this.isSpinnerVisible$ = of(true);
        const createTypicalRequest = { estimateId: this.estimateId, name: this.manageTypicalsForm.get('typicalsName')?.value };
        this.typicalsFacade.createTypical(createTypicalRequest);
      }
    });

    this.manageTypicalsForm = new FormGroup({
      typicalsName: new FormControl('', {
        validators: Validators.required,
        asyncValidators: this.typicalsNameUniqueValidator.bind(this),
        updateOn: 'submit' }
      ),
    });

    this.typicalsFacade.isTypicalSuccessfullyCreated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isTypicalCreated) => {
        if (isTypicalCreated) {
          this.isSpinnerVisible$ = of(false);
          this.closePopUp();
        }
      });
  }

  typicalsNameUniqueValidator(control: AbstractControl) {
    console.log(control, 'control');
    if(!control.value) {
      return of(null);
    } else {
      return this.typicalExists ? of({notUniqueName: true}) : of(null);
    }
    // return this.typicalsItemValidationService.typicalsItemExists({ estimateId: this.estimateId, name: trimValue }).pipe(
    //   map(exists => exists ? { notUniqueName: true } : null)
    // );
  }

  ngOnChanges(): void {
    this.isDisabledSaveButton = false;
    if (this.isEditTypicals) {
      this.isDisabledSaveButton = true;
    }
  }

  public get typicalName() {
    return this.manageTypicalsForm.get('typicalsName') || null;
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

  createTypicals() {
    this.typicalsFacade.typicalItemExists({ estimateId: this.estimateId, name: this.typicalName?.value });

    this.isOnSubmit = true;
  }

  public get showErrorForWhitespaceInvalidTypicalsName() {
    return !this.typicalName.valid && this.typicalName.errors?.required && this.isOnSubmit && this.typicalName.errors?.whitespace;
  }

  public get showErrorForUniqueTypicalsName() {
    return this.typicalName.errors?.notUniqueName && this.isOnSubmit;
  }
}
