import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AngularSplitModule } from 'angular-split';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { cloneDeep } from 'lodash';
import { Observable, Subject, combineLatest } from 'rxjs';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';

import { AssembliesFacade, ROUTE_PATHS,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { AssemblyItemUi, CalculationBaseType, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Breadcrumb, SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

import { StateService } from '../../application-services/state.service';
import { AssemblyItemsUpdateMonitor, UPDATE_STATUS } from '../../services/assembly-items-update-monitor';
import { AssemblyDetailsComponent } from '../../components/assembly-details/assembly-details.component';
import { AssemblyContentSearchComponent } from '../../components/assembly-content-search/assembly-content-search.component';
import { featureScopeFactory } from '../../transloco.scope';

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
  @ViewChild('viewerParent') viewerParent: ElementRef;

  isAssemblyValid = false;
  breadCrumbs: Breadcrumb[];
  currentCustomerId: string;
  assemblyName: string;
  assemblyItems: AssemblyItemUi[];
  isSpinnerVisible$: Observable<boolean>;
  access3DViewer: boolean = false;
  private hasUnsavedChanges = false; // TODO - check how to handle this
  leaveDialog: {
    afterClosed$: Observable<boolean>;
  };
  config: SplitterConfig;
  assembliesHiddenIndustryList: string;
  private isEditingAssemblyItem = false;
  private isSavingAssembly = false;

  constructor(
    private assembliesFacade: AssembliesFacade,
    private stateService: StateService,
    private router: Router,
    private mepDialogService: MepDialogService,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private assemblyItemsUpdateMonitor: AssemblyItemsUpdateMonitor
  ) {
    this.stateService.selectedCustomerId$
      .pipe(take(1))
      .subscribe((customerId) => (this.currentCustomerId = customerId));
    this.stateService.access3DViewer$
      .pipe(take(1))
      .subscribe((access3DViewer) => {
        this.access3DViewer = access3DViewer
      });

    this.breadCrumbs = this.setupBreadCrumb();

    // TODO
    // this.assetManager.assemblyIsSaved$.pipe(takeUntil(this.unsubscribe$)).subscribe((assemblySaved) => {
    //   this.hasUnsavedChanges = !assemblySaved;
    // });
      
    // this.assembliesFacade.assemblyItems$
    //   .pipe(takeUntil(this.unsubscribe$))
    //   .subscribe((assemblyItems) => {
    //     const searchForTopazItems = assemblyItems
    //       .filter((item) => item.source === 'topaz')
    //       .map((item) => item.sourceId);

    //     if (searchForTopazItems.length > 0) {
    //       this.assembliesFacade.searchForTopazItems(searchForTopazItems);
    //     }
    //   });
    // //TODO
    // this.assetManager.updatedItems$
    //   .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.assembliesFacade.topazItems$))
    //   .subscribe(([items, topazItems]) => {
    //     const assemblyItems = [];
    //     const searchForTopazItems = [];
    //     for (const item of items) {
    //       if (topazItems.findIndex((topazItem) => topazItem.id === item.assemblyItemData.sourceId) === -1) {
    //         searchForTopazItems.push(item.assemblyItemData.sourceId);
    //       }

    //       const assemblyItem: AssemblyItem = {
    //         id: item.id,
    //         topazId: item.assemblyItemData.sourceId,
    //         quantity: item.assemblyItemData.quantity,
    //         base: item.assemblyItemData.base as CalculationBaseType,
    //       };
    //       assemblyItems.push(assemblyItem);
    //     }

    //     if (searchForTopazItems.length > 0) {
    //       this.assembliesFacade.searchForTopazItems(searchForTopazItems);
    //     }

    //     this.assembliesFacade.updateAssemblyItems(assemblyItems);
    //   });
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if (!this.hasUnsavedChanges) {
      return true;
    }

    const navigateAway$: Subject<boolean> = new Subject<boolean>();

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
      navigateAway$.next(dialogResult);
    });

    return navigateAway$;
  }

  ngOnInit() {
    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.selectedAssembly$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([items, assembly]) => {
        this.assemblyItems = items;
        //if assemblyName is not undefined or null, it must be kept, when the assembly is open should be take from store
        this.assemblyName =
          this.assemblyName !== undefined && this.assemblyName !== null ? this.assemblyName : assembly?.description;
        this.isAssemblyValid = this.isValidAssembly();
      });

    this.isSpinnerVisible$ = this.assembliesFacade.isSpinnerVisible$;

    this.assembliesFacade.splitterConfigurationForAssemblyBuilder$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);
    });

    this.assembliesFacade.isSavingAssembly$.pipe(takeUntil(this.unsubscribe$)).subscribe((isSavingAssembly) => {
      this.isSavingAssembly = isSavingAssembly;
    });

    combineLatest([
      this.assembliesFacade.isEditingAssemblyItem$,
      this.assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isEditingAssemblyItem, updateStatusAssemblyItemsGrid]) => {
        this.isEditingAssemblyItem = isEditingAssemblyItem;

        //isEditingAssemblyItem is set on false in AssemblyDetailsGridComponent when updating assembly items grid failed because of invalid data
        //OR in the reducer, after the the grid was successfully updated, the assembly items were updated in creator and the notification from creator had arrived
        if (!isEditingAssemblyItem) {
          //show toaster if failure
          if (updateStatusAssemblyItemsGrid === UPDATE_STATUS.updateFailure) {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
          }
          //save assembly when the update is completed
          if (updateStatusAssemblyItemsGrid === UPDATE_STATUS.updateCompleted) {
            this.assembliesFacade.saveAssembly(this.assemblyName, this.assemblyItems);
          }
        }
      });
  }

  onValidateAssembly(e) {
    this.isAssemblyValid = e && this.isValidAssembly();
  }

  onChangeAssemblyName(e) {
    this.assemblyName = e;
    this.isAssemblyValid = this.isValidAssembly();
    this.hasUnsavedChanges = true;
  }

  private isValidAssembly(): boolean {
    return this.assemblyItems.length !== 0 && Boolean(this.assemblyName?.trim());
  }

  setupBreadCrumb() : Breadcrumb[] {
    // TODO - handle the breadcrumbs after support for assembly builder is added
    let breadcrumbLists = [];
    breadcrumbLists.push({ name: this.assemblyName, path: null });

    return breadcrumbLists;
  }

  onSaveAssembly() {
    this.assembliesFacade.setIsSavingAssembly(true);

    if (this.isSavingAssembly) {
      if (this.isEditingAssemblyItem) {
        //if one or more assembly items have been edited, ensure the assembly item data grid is updated before saving assembly
        this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.updateNeeded);
      } else {
        this.assembliesFacade.saveAssembly(this.assemblyName, this.assemblyItems);
      }
    }
  }

  onCloseAssembly() {
    if (this.isEditingAssemblyItem) {
      this.hasUnsavedChanges = true;
    }

    this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.none);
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

  //use HostListener to ensure that we clearInMemoryDatabase also when close the tab or the browser
  //https://wesleygrimes.com/angular/2019/03/29/making-upgrades-to-angular-ngondestroy.html
  @HostListener('window:beforeunload')
  ngOnDestroy(): void {
    this.unsubscribe$.next();
    //this.assembliesFacade.clearInMemoryDatabase(); TODO - check if any action is now needed
  }
}
