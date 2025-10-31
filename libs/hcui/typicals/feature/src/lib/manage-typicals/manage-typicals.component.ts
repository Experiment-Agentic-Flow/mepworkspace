import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HcuiTypicalsDataAccessModule, TypicalsFacade } from '@hcworkspace/hcui/typicals/data-access';
import { CreateTypicalRequest, TypicalDefinition, WbsTagForTypical } from '@hcworkspace/hcui/typicals/model';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { DxAccordionModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { cloneDeep, isEqual } from 'lodash';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';
import { Observable, Subject, combineLatest, filter, of, take, takeUntil } from 'rxjs';
import { featureScopeFactory } from '../transloco.scope';
import { TypicalItemsGridComponent } from '../typical-items-grid/typical-items-grid.component';
import { WorkBreakdownQuantityGridComponent } from '../work-breakdown-quantity-grid/work-breakdown-quantity-grid.component';

@Component({
  selector: 'manage-typicals',
  templateUrl: './manage-typicals.component.html',
  styleUrl: './manage-typicals.component.scss',
  imports: [
    CommonModule,
    DxPopupModule,
    DxAccordionModule,
    TranslocoDirective,
    DxTooltipModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
    NgxTrimDirectiveModule,
    TypicalItemsGridComponent,
    WorkBreakdownQuantityGridComponent,
    HcuiTypicalsDataAccessModule,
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
  estimateLineItemIds: string[];
  selectedEstimateLineItems: EstimateLineItem[];
  selectedWbsCategory: { id: string; name: string };
  wbsTags: WbsTagForTypical[] = [];
  customerForestId: string;
  typicalDefinition: TypicalDefinition;
  wbsTagsList: WbsTagForTypical[];
  editTypicalRequest: TypicalDefinition;
  showTypicalPopUp = false;
  accordionItems: any[] = [];
  accordionSelectedItems: any[] = [];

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
    private wbsApi: HcuiWbsApi,
    private estimatesTakeoffApi: EstimateTakeoffApi
  ) {
    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId) => {
      this.estimateId = selectedEstimateId;
    });

    this.wbsApi.customerForestId$.pipe(take(1)).subscribe((forestId) => (this.customerForestId = forestId));
  }

  ngOnInit(): void {
    this.isSpinnerVisible$ = of(false);

    this.initializeAccordion();

    this.typicalsFacade.isExistingTypical$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((typicalExist) => typicalExist != null)
      )
      .subscribe((typicalExists) => {
        this.typicalExists = typicalExists;

        if (typicalExists) {
          this.typicalName?.setErrors({ notUniqueName: true });
        } else {
          if (this.isEditTypicals) {
            this.editTypicalRequest.typicalHeaderName = this.typicalName?.value;
            this.submitEditTypical();
          } else {
            this.submitCreateTypical();
          }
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
      this.typicalsFacade.typicalDefinition$
        .pipe(
          takeUntil(this.unsubscribe$),
          filter((typicalDefinition) => typicalDefinition != null)
        )
        .subscribe((typicalDefinition) => {
          this.typicalDefinition = cloneDeep(typicalDefinition);
          this.selectedEstimateLineItems = this.typicalDefinition.items;
          this.estimatesTakeoffApi.setSelectedItems(this.typicalDefinition.items);
          this.estimateLineItemIds = this.typicalDefinition.items.map((item) => item.id);
          this.manageTypicalsForm.get('typicalsName').setValue(this.typicalDefinition.typicalHeaderName);
          this.wbsTags = cloneDeep(this.typicalDefinition.tags);
          this.selectedWbsCategory = {
            id: this.typicalDefinition.categoryId,
            name: this.typicalDefinition.categoryName,
          };

          this.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: this.typicalDefinition.typicalHeaderId };
          this.showTypicalPopUp = true;
        });
    } else {
      this.selectedEstimateLineItems = this.estimatesTakeoffApi.getSelectedItems();
      this.estimateLineItemIds = this.selectedEstimateLineItems.map((item) => item.id);
      this.showTypicalPopUp = true;
    }

    this.manageTypicalsForm.controls.typicalsName.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.manageTypicalsForm.controls.typicalsName.clearAsyncValidators();
    });

    combineLatest([
      this.typicalsFacade.isTypicalSuccessfullyCreated$,
      this.typicalsFacade.isTypicalSuccessfullyUpdated$,
      this.typicalsFacade.isErrorOnTypical$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isTypicalCreated, isTypicalUpdated, isErrorOnTypical]) => {
        if (isTypicalCreated || isTypicalUpdated) {
          this.isSpinnerVisible$ = of(false);
          this.closePopUp();
        } else if (isErrorOnTypical) {
          this.isSpinnerVisible$ = of(false);
          this.typicalsFacade.resetTypical();

          if (this.isEditTypicals) {
            this.showTypicalPopUp = true;
          }
        }
      });
  }

  typicalsNameUniqueValidator(control: AbstractControl) {
    return this.typicalExists ? of({ notUniqueName: true }) : of(null);
  }

  closePopUp() {
    this.closeManageTypicalsPopUp.emit(false);
    this.manageTypicalsForm.reset();
    this.typicalsFacade.resetTypical();

    //remove outlet route
    const outlets = {};
    outlets[this.TYPICALS_OUTLET_NAME] = null;
    this.router.navigate([{ outlets: outlets }]);
  }

  onPopupHiding() {
    this.closePopUp();
    this.errorKey = null;
  }

  onSubmit(): void {
    this.isOnSubmit = true;

    if (this.manageTypicalsForm.valid) {
      if (this.isEditTypicals) {
        if (
          this.typicalName.value.localeCompare(this.typicalDefinition.typicalHeaderName, undefined, {
            sensitivity: 'base',
          }) === 0
        ) {
          if (
            this.typicalName.value.localeCompare(this.typicalDefinition.typicalHeaderName, undefined, {
              sensitivity: 'variant',
            }) !== 0
          ) {
            this.editTypicalRequest.typicalHeaderName = this.typicalName?.value;
          }
          this.submitEditTypical();
        } else {
          this.typicalsFacade.isExistingTypical({ estimateId: this.estimateId, name: this.typicalName?.value });
        }
      } else {
        this.typicalsFacade.isExistingTypical({ estimateId: this.estimateId, name: this.typicalName?.value });
      }
    }
  }

  submitCreateTypical() {
    this.isSpinnerVisible$ = of(true);

    const createTypicalRequest: CreateTypicalRequest = {
      estimateId: this.estimateId,
      name: this.typicalName?.value,
      categoryId: this.selectedWbsCategory?.id,
      categoryName: this.selectedWbsCategory?.name,
      forestId: this.customerForestId,
      wbsTagList: this.wbsTags,
      typicalDefinitionIds: this.estimateLineItemIds,
    };

    this.typicalsFacade.createTypical(createTypicalRequest);
  }

  submitEditTypical() {
    this.isSpinnerVisible$ = of(true);
    let deletedLineItemIdsWithLinkedAnnotations: string[] = [];
    let annotationGroupIdsToDelete: string[] = [];

    if (!isEqual(this.wbsTags, this.typicalDefinition.tags)) {
      this.editTypicalRequest.tags = this.wbsTags;
    }

    if (this.estimateLineItemIds.length !== this.typicalDefinition.items.length) {
      this.editTypicalRequest.items = this.typicalDefinition.items.filter((item) =>
        this.estimateLineItemIds.includes(item.id)
      );

      this.typicalDefinition.items
        .filter(
          (item) =>
            item.isAutomaticFitting === null && !this.estimateLineItemIds.includes(item.id) && item.annotationGroupId
        )
        .forEach((item) => {
          deletedLineItemIdsWithLinkedAnnotations.push(item.id);
          annotationGroupIdsToDelete.push(item.annotationGroupId);
        });
    }
    this.typicalsFacade.editTypical(
      this.editTypicalRequest,
      deletedLineItemIdsWithLinkedAnnotations,
      annotationGroupIdsToDelete,
      this.estimateId
    );
  }

  onCategoryChanged(category: { id: string; name: string }) {
    this.selectedWbsCategory = category;
    this.wbsTags = [];

    if (this.isEditTypicals) {
      this.editTypicalRequest.categoryId = category.id;
      this.editTypicalRequest.categoryName = category.name;
    }
  }

  onWbsTagListUpdated(wbsTag: WbsTagForTypical) {
    const index = this.wbsTags.findIndex((item) => item.id === wbsTag.id);
    if (index === -1) {
      this.wbsTags.push(wbsTag);
    } else if (!this.isEditTypicals && wbsTag.quantity === 0) {
      this.wbsTags.splice(index, 1);
    } else {
      this.wbsTags[index] = wbsTag;
    }
  }

  onItemRemoved(estimateLineItemIds: string[]): void {
    this.estimateLineItemIds = this.estimateLineItemIds.filter((id) => !estimateLineItemIds.includes(id));
  }

  /**
   * Initialize accordion state from localStorage and populate accordion items.
   * Uses dataSource with selectedItems to control which panels are expanded.
   */
  initializeAccordion(): void {
    const wbsState = localStorage.getItem('typicals-wbs');
    const itemsState = localStorage.getItem('typicals-items');

    // Define accordion items for dataSource binding
    this.accordionItems = [
      { id: 0, title: 'wbs' },
      { id: 1, title: 'items' }
    ];

    this.accordionSelectedItems = [];

    // Restore expanded state from localStorage
    if (wbsState !== 'collapse') {
      this.accordionSelectedItems.push(this.accordionItems[0]);
    }
    if (itemsState !== 'collapse') {
      this.accordionSelectedItems.push(this.accordionItems[1]);
    }
  }

  /**
   * Handle accordion selection changes and persist state to localStorage.
   * Converts selected items to indices to determine which panels are expanded.
   */
  onAccordionSelectionChanged(e: any): void {
    const selectedItems = e.component.option('selectedItems');
    const allItems = e.component.option('items');

    // Convert selected items to indices
    const selectedIndices = selectedItems.map((item: any) => allItems.indexOf(item));

    if (selectedIndices.includes(0)) {
      localStorage.setItem('typicals-wbs', 'expand');
    } else {
      localStorage.setItem('typicals-wbs', 'collapse');
    }

    if (selectedIndices.includes(1)) {
      localStorage.setItem('typicals-items', 'expand');
    } else {
      localStorage.setItem('typicals-items', 'collapse');
    }
  }
  ngOnDestroy(): void {
    this.estimatesTakeoffApi.setSelectedItems([]);
    this.unsubscribe$.next();
  }
}
