import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  ASSEMBLIES_HIDDEN_ROOT_FOLDER,
  AssembliesFacade,
  AssetManagerService,
  ROUTE_PATHS,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyItem, BaseType, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Breadcrumb, SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { Web3DViewer } from '@technology/web3d';
import { cloneDeep } from 'lodash';
import { Observable, Subject, combineLatest } from 'rxjs';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AssemblyItemsUpdateMonitor, UPDATE_STATUS } from '../../services/assembly-items-update-monitor';
import { AssemblyDetailsComponent } from '../../components/assembly-details/assembly-details.component';
import { AngularSplitModule } from 'angular-split';
import { CommonModule } from '@angular/common';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AssemblyContentSearchComponent } from '../../components/assembly-content-search/assembly-content-search.component';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedUserInterfaceMepSpinnerModule,
    AssemblyDetailsComponent,
    AssemblyContentSearchComponent,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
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
  viewer: Web3DViewer;
  @ViewChild('viewerParent') viewerParent: ElementRef;

  isAssemblyValid = false;
  breadCrumbs: Breadcrumb[];
  selectedFolderPath: string;
  currentCustomerId: string;
  assemblyName: string;
  assemblyItems: AssemblyItem[];
  isSpinnerVisible$: Observable<boolean>;
  access3DViewer: boolean;
  private hasUnsavedChanges = false;
  leaveDialog: {
    afterClosed$: Observable<boolean>;
  };
  config: SplitterConfig;
  assembliesHiddenIndustryFolder: string;
  private isEditingAssemblyItem = false;
  private isSavingAssembly = false;

  constructor(
    private assetManager: AssetManagerService,
    private assembliesFacade: AssembliesFacade,
    private stateService: StateService,
    private router: Router,
    private mepDialogService: MepDialogService,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private assemblyItemsUpdateMonitor: AssemblyItemsUpdateMonitor
  ) {
    combineLatest([
      this.assembliesFacade.selectedRootFolderId$,
      this.assembliesFacade.rootFolders$,
      this.assembliesFacade.selectedFolder$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([rootFolderId, rootFolders, selectedFolder]) => {
        this.selectedFolderPath = selectedFolder?.path;
        this.assembliesHiddenIndustryFolder = rootFolders.find(
          (rootFolder) => rootFolder.id === rootFolderId
        ).folderName;
      });

    this.stateService.selectedCustomerId$
      .pipe(take(1))
      .subscribe((customerId) => (this.currentCustomerId = customerId));
    this.stateService.access3DViewer$
      .pipe(take(1))
      .subscribe((access3DViewer) => {
        this.access3DViewer = access3DViewer
      });

    this.breadCrumbs = this.setupBreadCrumb();

    this.assetManager.assemblyIsSaved$.pipe(takeUntil(this.unsubscribe$)).subscribe((assemblySaved) => {
      this.hasUnsavedChanges = !assemblySaved;
    });

    this.assetManager.updatedItems$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.assembliesFacade.topazItems$))
      .subscribe(([items, topazItems]) => {
        const assemblyItems = [];
        const searchForTopazItems = [];
        for (const item of items) {
          if (topazItems.findIndex((topazItem) => topazItem.id === item.assemblyItemData.sourceId) === -1) {
            searchForTopazItems.push(item.assemblyItemData.sourceId);
          }

          const assemblyItem: AssemblyItem = {
            id: item.id,
            topazId: item.assemblyItemData.sourceId,
            quantity: item.assemblyItemData.quantity,
            base: item.assemblyItemData.base as BaseType,
          };
          assemblyItems.push(assemblyItem);
        }

        if (searchForTopazItems.length > 0) {
          this.assembliesFacade.searchForTopazItems(searchForTopazItems);
        }

        this.assembliesFacade.updateAssemblyItems(assemblyItems);
      });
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

  add3dViewer() {
    if (this.viewerParent && this.viewerParent.nativeElement && this.viewer instanceof Node) {
      if(!this.viewerParent.nativeElement.contains(this.viewer)){
        this.viewerParent.nativeElement.appendChild(this.viewer);

        //temporary fix - the viewer needs to be appended before the grid can be fit to the view
        setTimeout(() => {
          this.assetManager.fitGridToView();
        }, 1);
      }
    }
  }

  ngOnInit() {
    this.viewer = this.assetManager.getViewer();

    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.selectedAssembly$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([items, assembly]) => {

        if(this.access3DViewer) {
          this.add3dViewer();
        }

        this.assemblyItems = items;
        //if assemblyName is not undefined or null, it must be kept, when the assembly is open should be take from store
        this.assemblyName =
          this.assemblyName !== undefined && this.assemblyName !== null ? this.assemblyName : assembly?.assetName;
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
            this.assembliesFacade.saveAssembly(this.assemblyName);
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

  setupBreadCrumb() {
    if (!this.selectedFolderPath) return null;

    const filteredOutFolderPath = this.filterOutNotVisibleFolders();
    const foldersList: string[] = filteredOutFolderPath.split('/');

    let breadcrumbFolders = [];
    foldersList.forEach((folder) => {
      breadcrumbFolders.push({ name: folder.replace(new RegExp('␞', 'g'), '/'), path: null });
    });

    return breadcrumbFolders;
  }

  filterOutNotVisibleFolders() {
    let pathToFilterOut = this.currentCustomerId.concat(
      '/',
      ASSEMBLIES_HIDDEN_ROOT_FOLDER,
      '/',
      this.assembliesHiddenIndustryFolder
    );
    const indexToRemoveFrom = this.selectedFolderPath.indexOf(pathToFilterOut) + pathToFilterOut.length;

    return this.selectedFolderPath.slice(indexToRemoveFrom + 1);
  }

  onSaveAssembly() {
    this.assembliesFacade.setIsSavingAssembly(true);

    if (this.isSavingAssembly) {
      if (this.isEditingAssemblyItem) {
        //if one or more assembly items have been edited, ensure the assembly item data grid is updated before saving assembly
        this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.updateNeeded);
      } else {
        this.assembliesFacade.saveAssembly(this.assemblyName);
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
    this.assembliesFacade.clearInMemoryDatabase();
  }
}
