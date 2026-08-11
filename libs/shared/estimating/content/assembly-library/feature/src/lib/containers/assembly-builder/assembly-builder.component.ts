import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, Signal, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { cloneDeep } from 'lodash';
import { Observable, Subject, combineLatest } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

import { AssembliesFacade, ROUTE_PATHS } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  Assembly,
  AssemblyItemUi,
  CalculationBaseType,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  Breadcrumb,
  SharedUserInterfaceMepNavigationBreadcrumbsModule,
} from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { AssemblyContentSearchComponent } from '../../components/assembly-content-search/assembly-content-search.component';
import {
  AssemblyDetailsComponent,
  IAssemblyDetailsChange,
} from '../../components/assembly-details/assembly-details.component';
import { featureScopeFactory } from '../../transloco.scope';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../custom-assemblies-flags';
import { Guid } from 'guid-typescript';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';

const ASSEMBLY_DETAIL_AREA_INDEX = 0;
const CONTENT_SEARCH_AREA_INDEX = 1;
const MAX_AREA_SIZE = 100;
const MIN_AREA_SIZE = 0;

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
  imports: [
    CommonModule,
    TranslocoDirective,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedUserInterfaceMepSpinnerModule,
    AssemblyDetailsComponent,
    AssemblyContentSearchComponent,
    AngularSplitModule,
    DxTemplateModule,
    DxTooltipModule,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: ContentListManagementApi, useExisting: ContentListManagementApiService },
  ],
})
export class AssemblyBuilderComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private readonly unsubscribe$ = new Subject<void>();
  @ViewChild(AssemblyDetailsComponent) assemblyDetails: AssemblyDetailsComponent;
  isAssemblyValid = false;
  navigateAway$: Subject<boolean> = new Subject<boolean>();
  isNewAssembly = true;
  breadCrumbs: Breadcrumb[];
  currentCustomerId: string;
  trackingAssemblyName: string;
  assemblyName: string = null;
  assemblyItems: AssemblyItemUi[];
  key: string = undefined;
  saveButtonTooltipEntries: { key: string; value: any }[] = [];
  isSpinnerVisible$: Observable<boolean>;
  leaveDialog: {
    afterClosed$: Observable<boolean>;
  };
  config: SplitterConfig;
  hasItems = false;
  takeoffType: AssemblyType;
  takeOffTypeValidationError: string;
  assemblyType: AssemblyType;
  selectedAssemblyId: string;
  isDesignationInUse: boolean;

  private readonly isTruEst_Designations: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_Designations
  );

  @Input() assemblyCategory: string;

  private trackingItems: AssemblyItemUi[] = [];
  readonly itemsLimit = 100;

  constructor(
    private assembliesFacade: AssembliesFacade,
    private customerApi: CustomerApi,
    private router: Router,
    private toastService: ToastService,
    private mepDialogService: MepDialogService,
    private translocoService: TranslocoService,
    private contentListManagementApi: ContentListManagementApi,
    private featureFlagsApi: FeatureFlagsApi,
    private dialogService: MepDialogService,
    private schedulesApi: SchedulesApi
  ) {
    this.currentCustomerId = this.customerApi.selectedCustomerId();
  }

  ngOnInit() {
    this.setupBreadCrumbs();

    this.assembliesFacade.selectedDesignationInUse$.pipe(takeUntil(this.unsubscribe$)).subscribe((inUse) => {
      this.isDesignationInUse = inUse;
    });

    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.selectedAssembly$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([items, assembly]) => {
        this.selectedAssemblyId = assembly?.id;
        if (assembly) {
          this.isNewAssembly = false;
        }
        this.assemblyItems = items || [];
        this.hasItems = items?.length > 0;

        this.handleTakeOffType(assembly);

        this.trackingAssemblyName = assembly?.description;
        //if assemblyName is not undefined or null, it must be kept, when the assembly is open should be take from store
        this.assemblyName =
          this.assemblyName !== undefined && this.assemblyName !== null ? this.assemblyName : assembly?.description;
        this.key = this.key !== undefined ? this.key : assembly?.key;
        this.isAssemblyValid = this.isValidAssembly();
      });

    this.isSpinnerVisible$ = this.assembliesFacade.isSpinnerVisible$;

    this.assembliesFacade.splitterConfigurationForAssemblyBuilder$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);
    });

    // Get the original item list to check for changes in the assembly.
    // Reset the trackingItems in case the assembly is saved and the user continues to edit the assembly.
    this.assembliesFacade.trackingAssemblyItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((trackingItems) => {
      this.trackingItems = trackingItems;
    });
  }

  getTakeoffTypeFromAssemblyItems(): AssemblyType {
    if (!this.assemblyItems || this.assemblyItems?.length === 0) {
      return undefined;
    }
    const takeoffTypes = this.assemblyItems.map((item) => item.calculationBase);
    const hasCount = takeoffTypes.includes(CalculationBaseType.Count);
    const hasLength = takeoffTypes.includes(CalculationBaseType.Length);
    return this.getTakeoffType(hasCount, hasLength);
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    const dataGrid = this.assemblyDetails.assemblyDetailsGrid.mepGrid.dxGrid.instance;
    const hasUnsavedChanges =
      JSON.stringify(this.assemblyItems) !== JSON.stringify(this.trackingItems) ||
      this.assemblyName !== this.trackingAssemblyName;
    //Show dialog if the user has pending or unsaved changes
    if (dataGrid.hasEditData() || hasUnsavedChanges) {
      if (!this.leaveDialog) {
        const dialogOptions = createDialogOptions({
          title: this.translocoService.translate('assemblies.assembliesBuilder.closeDialogTitle'),
          message: this.translocoService.translate('assemblies.assembliesBuilder.closeDialogMessage'),
          primaryButtonText: this.translocoService.translate('assemblies.assembliesBuilder.closeDialogLeaveButton'),
          secondaryButtonText: this.translocoService.translate('assemblies.assembliesBuilder.closeDialogStayButton'),
        });
        this.leaveDialog = this.mepDialogService.customDialog(dialogOptions);
      }

      this.leaveDialog.afterClosed$.subscribe((dialogResult) => {
        this.leaveDialog = null;
        this.navigateAway$.next(dialogResult);
      });
    } else {
      return true;
    }

    return this.navigateAway$;
  }

  onValidateAssembly(e) {
    this.isAssemblyValid = e && this.isValidAssembly();
  }

  onChangeAssemblyDetails(e: IAssemblyDetailsChange) {
    if (e.assemblyName !== undefined && e.assemblyName !== null) {
      this.assemblyName = e.assemblyName;
    }
    if (e.key !== undefined) {
      this.key = e.key;
    }
    if (e.takeoffTypeCount !== undefined && e.takeoffTypeLength !== undefined) {
      this.assemblyType = this.getTakeoffType(e.takeoffTypeCount, e.takeoffTypeLength);
    }
    this.isAssemblyValid = this.isValidAssembly();
  }

  getTakeoffType(takeoffTypeCount: boolean, takeoffTypeLength: boolean): AssemblyType {
    if (takeoffTypeCount && takeoffTypeLength) {
      return AssemblyType.LengthAndCount;
    } else if (takeoffTypeCount) {
      return AssemblyType.Count;
    } else if (takeoffTypeLength) {
      return AssemblyType.Length;
    } else {
      return undefined;
    }
  }

  private isValidAssembly(): boolean {
    this.saveButtonTooltipEntries = [];
    // Prevent saving and display proper tooltip when no items
    if (!this.hasItems && this.assemblyCategory !== AssemblyCategory.Designation) {
      this.saveButtonTooltipEntries.push({ key: 'disabledSaveButtonTooltip', value: undefined });
      return false;
    }

    if (
      (!this.assemblyType && this.assemblyCategory === AssemblyCategory.Designation) ||
      this.takeOffTypeValidationError
    ) {
      this.saveButtonTooltipEntries.push({ key: 'disabledDesignationSaveButtonTooltip', value: undefined });
      return false;
    }

    // Prevent saving and display proper tooltip when no assembly name
    const nameMissing = !this.assemblyName?.trim();

    // Prevent saving and display proper tooltip when all items have absolute calculation base
    const allAssemblyItemsAbsolute =
      this.assemblyItems.length !== 0 &&
      this.assemblyItems.every((item) => item.calculationBase === CalculationBaseType.Absolute);

    // Prevent saving and display proper tooltip items exceed the maximum limit
    const itemsExceedLimit = this.assemblyItems.length > this.itemsLimit;

    if (!allAssemblyItemsAbsolute && !nameMissing && !itemsExceedLimit) {
      // Set default as save button may be disabled due to validation rules, even if this method returns true
      this.saveButtonTooltipEntries.push({ key: 'disabledSaveButtonDefaultTooltip', value: undefined });
      return true;
    }

    if (allAssemblyItemsAbsolute) {
      this.saveButtonTooltipEntries.push({ key: 'disabledSaveButtonAbsoluteTooltip', value: undefined });
    }

    if (nameMissing) {
      this.saveButtonTooltipEntries.push({
        key:
          this.assemblyCategory === AssemblyCategory.Designation
            ? 'disabledDesignationSaveButtonTooltip'
            : 'disabledSaveButtonTooltip',
        value: undefined,
      });
    }

    if (itemsExceedLimit) {
      this.saveButtonTooltipEntries.push({ key: 'disabledSaveButtonLimitTooltip', value: { limit: this.itemsLimit } });
    }
    return false;
  }

  setupBreadCrumbs() {
    combineLatest([this.assembliesFacade.selectedList$, this.contentListManagementApi.lists$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedList, lists]) => {
        const parentListId = selectedList?.parentId;
        const parentLists = [];

        if (parentListId) {
          let currentListId = parentListId;

          while (currentListId) {
            const parentList = lists.find((list) => list.id === currentListId);
            if (parentList) {
              parentLists.unshift(parentList);
              currentListId = parentList.parentId;
            } else {
              currentListId = null;
            }
          }
        }

        //Add the current list
        parentLists.push(selectedList);

        this.breadCrumbs = parentLists.map((list) => ({ name: list.description, path: null }));
      });
  }

  onSaveAssembly() {
    let dataGrid;
    dataGrid = this.assemblyDetails.assemblyDetailsGrid.mepGrid.dxGrid.instance;
    //Check if the grid has pending changes and save them
    if (dataGrid.hasEditData()) {
      dataGrid.saveEditData().then(() => {
        //Recheck the validity of the saved data. This is necessary because if the focus is not lost, the isAssemblyValid value may not be updated
        this.isAssemblyValid = this.isValidAssembly();
        if (!this.isAssemblyValid || dataGrid.hasEditData()) {
          //Validation rules are not met
          this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
          return;
        }
        this.saveAssembly();
      });
    } else {
      this.saveAssembly();
    }
  }

  onCloseAssembly() {
    //Try to navigate away from the page, the logic will be handled in the canDeactivate method
    if (this.assemblyCategory === AssemblyCategory.Designation) {
      this.router.navigate([ROUTE_PATHS.DESIGNATIONS]);
    } else {
      this.router.navigate([ROUTE_PATHS.ASSEMBLIES]);
    }
  }

  onDragEnd(columnIndex: number, e: { gutterNum: number; sizes: number[] }) {
    if (columnIndex === -1) {
      // Column dragged
      this.config.columns.forEach((column, index) => (column.size = e.sizes[index]));
    } else {
      //Row drag
      this.config.columns[columnIndex].rows.forEach((row, index) => (row.size = e.sizes[index]));
    }
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private saveAssembly() {
    if (this.isTruEst_Designations()) {
      if (this.isNewAssembly) {
        this.assembliesFacade.createAssemblyUsingOrchestration({
          transactionId: Guid.create().toString(),
          name: this.assemblyName,
          key: this.key,
          assemblyItems: this.assemblyItems,
          assemblyCategory: this.assemblyCategory,
          assemblyType: this.assemblyType,
        });
      } else {
        this.assembliesFacade.updateAssembly({
          transactionId: Guid.create().toString(),
          assemblyId: this.selectedAssemblyId,
          name: this.assemblyName,
          key: this.key,
          assemblyItems: this.assemblyItems,
          assemblyCategory: this.assemblyCategory,
          assemblyType: this.assemblyType,
        });
      }
      //clear schedules flag to force reloading schedules when the user navigates back automate takeoff or autocount panel
      this.schedulesApi.deleteAllSchedules();
    } else {
      if (this.isNewAssembly) {
        this.assembliesFacade.saveNewAssembly(
          this.assemblyName,
          this.assemblyCategory,
          this.assemblyItems,
          this.assemblyType
        );
      } else {
        this.assembliesFacade.saveAssembly(
          this.assemblyName,
          this.assemblyItems,
          this.assemblyCategory,
          this.assemblyType
        );
      }
    }
  }

  expandArea(): void {
    if (this.config.columns[ASSEMBLY_DETAIL_AREA_INDEX].size === MAX_AREA_SIZE) {
      return;
    }
    this.config.columns.forEach((column) => (column.sizeBeforeCollapse = column.size));
    this.config.columns[CONTENT_SEARCH_AREA_INDEX].size = MIN_AREA_SIZE;
    this.config.columns[ASSEMBLY_DETAIL_AREA_INDEX].size = MAX_AREA_SIZE;
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  collapseArea(): void {
    if (this.config.columns[ASSEMBLY_DETAIL_AREA_INDEX].size !== MAX_AREA_SIZE) {
      return;
    }
    this.config.columns.forEach((column) => (column.size = column.sizeBeforeCollapse));
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  handleTakeOffType(selectedAssembly: Assembly): void {
    // takeoff type is automatically updated for assemblies and designations that haven't been taken off
    var currentTakeoffType = this.assemblyType;
    if (this.assemblyCategory == AssemblyCategory.Assembly || !this.isDesignationInUse) {
      if (this.hasItems) {
        this.takeoffType = this.getTakeoffTypeFromAssemblyItems();
      } else {
        this.takeoffType = selectedAssembly?.assemblyType;
      }
      this.assemblyType = this.takeoffType;
    }

    // no extra actions for assemblies
    if (this.assemblyCategory == AssemblyCategory.Assembly) {
      return;
    }

    if (!this.isDesignationInUse) {
      // designation hasn't been taken off
      if (currentTakeoffType !== undefined && currentTakeoffType !== this.takeoffType && this.hasItems) {
        this.showTakeoffTypeChangedDialog();
      }

      return;
    }

    // designation has been taken off
    if (this.hasItems) {
      this.handleTakeoffTypeValidationError();
    } else {
      this.takeoffType = selectedAssembly?.assemblyType;
    }
  }

  private handleTakeoffTypeValidationError(): void {
    const nonAbsoluteItems = this.assemblyItems.filter((item) => item.calculationBase !== CalculationBaseType.Absolute);
    const countItems = nonAbsoluteItems.filter((item) => item.calculationBase === CalculationBaseType.Count);
    const lengthItems = nonAbsoluteItems.filter((item) => item.calculationBase === CalculationBaseType.Length);
    switch (this.takeoffType) {
      case AssemblyType.Count:
        this.takeOffTypeValidationError =
          countItems.length === nonAbsoluteItems.length ? null : 'takeoffTypeCountValidationMessage';
        break;
      case AssemblyType.Length:
        this.takeOffTypeValidationError =
          lengthItems.length === nonAbsoluteItems.length ? null : 'takeoffTypeLengthValidationMessage';
        break;
      case AssemblyType.LengthAndCount:
        this.takeOffTypeValidationError =
          countItems.length > 0 && lengthItems.length > 0 ? null : 'takeoffTypeCountLengthValidationMessage';
        break;
      default:
        this.takeOffTypeValidationError = null;
    }

    this.isAssemblyValid = this.isValidAssembly();
  }

  private showTakeoffTypeChangedDialog(): void {
    const dialogOptions = createDialogOptions({
      message: this.translocoService.translate('assemblies.assembliesBuilder.takeoffTypeChangesDialogMessage'),
      primaryButtonText: this.translocoService.translate('assemblies.assembliesBuilder.takeoffTypeChangesDialogButton'),
      dialogWidth: '400px',
    });

    this.dialogService.customDialog(dialogOptions);
  }
}
