import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AngularSplitModule } from 'angular-split';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { cloneDeep } from 'lodash';
import { Observable, Subject, combineLatest } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

import { AssembliesFacade, ROUTE_PATHS, } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyItemUi, CalculationBaseType, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Breadcrumb, SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

import { StateService } from '../../application-services/state.service';
import { AssemblyDetailsComponent } from '../../components/assembly-details/assembly-details.component';
import { AssemblyContentSearchComponent } from '../../components/assembly-content-search/assembly-content-search.component';
import { featureScopeFactory } from '../../transloco.scope';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoDirective,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedUserInterfaceMepSpinnerModule,
    AssemblyDetailsComponent,
    AssemblyContentSearchComponent,
    AngularSplitModule,
    DxTemplateModule,
    DxTooltipModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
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
  assemblyName: string;
  assemblyItems: AssemblyItemUi[];
  tooltipKeys: { key: string, value: any }[] = [];
  isSpinnerVisible$: Observable<boolean>;
  leaveDialog: {
    afterClosed$: Observable<boolean>;
  };
  config: SplitterConfig;
  assemblyItemsEnhancements: boolean = false;

  private trackingItems: AssemblyItemUi[] = [];
  readonly itemsLimit = 100;

  constructor(
    private assembliesFacade: AssembliesFacade,
    private stateService: StateService,
    private router: Router,
    private toastService: ToastService,
    private mepDialogService: MepDialogService,
    private translocoService: TranslocoService,
  ) {
    this.stateService.selectedCustomerId$
      .pipe(take(1))
      .subscribe((customerId) => (this.currentCustomerId = customerId));
    this.stateService.assemblyItemsEnhancements$
      .pipe(take(1))
      .subscribe((assemblyItemsEnhancements) => {
        this.assemblyItemsEnhancements = assemblyItemsEnhancements
      });
  }

  ngOnInit() {
    this.setupBreadCrumbs();

    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.selectedAssembly$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([items, assembly]) => {
        if (assembly) {
          this.isNewAssembly = false;
        }
        this.assemblyItems = items;
        this.trackingAssemblyName = assembly?.description;
        //if assemblyName is not undefined or null, it must be kept, when the assembly is open should be take from store
        this.assemblyName =
          this.assemblyName !== undefined && this.assemblyName !== null ? this.assemblyName : assembly?.description;
        this.isAssemblyValid = this.isValidAssembly();
      });

    this.isSpinnerVisible$ = this.assembliesFacade.isSpinnerVisible$;

    this.assembliesFacade.splitterConfigurationForAssemblyBuilder$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);

      //TODO - Remove after the feature flag will be enabled
      //Overwrite the default splitter config 
      if (this.assemblyItemsEnhancements && this.config.columns[0].size < 29) {
        this.config.columns[0].size = 29;
        this.config.columns[0].minSize = 29;
        this.config.columns[1].size = 71;
      }
    });

    // Get the original item list to check for changes in the assembly.
    // Reset the trackingItems in case the assembly is saved and the user continues to edit the assembly.
    this.assembliesFacade.trackingAssemblyItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((trackingItems) => {
      this.trackingItems = trackingItems;
    });
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    let dataGrid;
    //TODO - Remove after the feature flag will be enabled
    //Prevent accessing a non existing component
    if (this.assemblyItemsEnhancements) {
      dataGrid = this.assemblyDetails.assemblyDetailsGridNew.mepGrid.dxGrid.instance;
    } else {
      dataGrid = this.assemblyDetails.assemblyDetailsGrid.mepGrid.dxGrid.instance;
    }
    const hasUnsavedChanges =
      (JSON.stringify(this.assemblyItems) !== JSON.stringify(this.trackingItems)) ||
      (this.assemblyName !== this.trackingAssemblyName);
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

  onChangeAssemblyName(e) {
    this.assemblyName = e;
    this.isAssemblyValid = this.isValidAssembly();
  }

  private isValidAssembly(): boolean {

    // Prevent saving and display proper tooltip when all items have absolute calculation base
    let allAssemblyItemsAbsolute = this.assemblyItems.length !== 0 && this.assemblyItems.every(item => item.calculationBase === CalculationBaseType.Absolute);
    
    //set the tooltip keys based on the validation result
    this.tooltipKeys = this.updateTooltipKeys(allAssemblyItemsAbsolute);
    
    return this.assemblyItems.length !== 0 && Boolean(this.assemblyName?.trim()) && this.assemblyItems.length <= this.itemsLimit
      && !allAssemblyItemsAbsolute;
  }

  setupBreadCrumbs() {
    combineLatest([this.assembliesFacade.selectedList$, this.assembliesFacade.lists$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedList, lists]) => {

        const parentListId = selectedList?.parentId;
        const parentLists = [];

        if (parentListId) {
          let currentListId = parentListId;

          while (currentListId) {
            const parentList = lists.find(list => list.id === currentListId);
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

        this.breadCrumbs = parentLists.map(list => ({ name: list.description, path: null }));
      });
  }

  onSaveAssembly() {
    let dataGrid;
    //Prevent accessing a non existing component
    //To be removed when the feature flag will be enabled
    if (this.assemblyItemsEnhancements) {
      dataGrid = this.assemblyDetails.assemblyDetailsGridNew.mepGrid.dxGrid.instance;
    } else {
      dataGrid = this.assemblyDetails.assemblyDetailsGrid.mepGrid.dxGrid.instance;
    }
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
    this.router.navigate([ROUTE_PATHS.ASSEMBLIES]);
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

  //this method is called only when isAssemblyValid is false
  updateTooltipKeys(allAssemblyItemsAbsolute: boolean): { key: string, value: any }[] {
    
    //we can have multiple messages for tooltip, so we need to return an array of translation keys
    let translationKeys: { key: string, value: any }[] = [];

    if (allAssemblyItemsAbsolute) {
      translationKeys.push({ key: 'disabledSaveButtonAbsoluteTooltip', value: undefined });
    }
    
    if (!this.assemblyItems || this.assemblyItems.length === 0 || !this.assemblyName?.trim()) {
      translationKeys.push({ key: 'disabledSaveButtonTooltip', value: undefined });
    }
    
    if (this.assemblyItems && this.assemblyItems.length > this.itemsLimit) {
      translationKeys.push({ key: 'disabledSaveButtonLimitTooltip', value: { limit: this.itemsLimit } });
    }

    //this can happen for exammple when item are not valid to save (how many is zero)
    if (translationKeys.length === 0) {
      translationKeys.push({ key: 'disabledSaveButtonDefaultTooltip', value: undefined });

    }
    return translationKeys;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private saveAssembly() {
    if (this.isNewAssembly) {
      this.assembliesFacade.saveNewAssembly(this.assemblyName, this.assemblyItems);
    } else {
      this.assembliesFacade.saveAssembly(this.assemblyName, this.assemblyItems);
    }
  }
}
