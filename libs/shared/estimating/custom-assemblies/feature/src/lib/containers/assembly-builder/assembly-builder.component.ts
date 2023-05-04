import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  ASSEMBLIES_HIDDEN_ROOT_FOLDER,
  AssembliesFacade,
  AssetManagerService,
  ROUTE_PATHS,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyItem, BaseType, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { TranslocoService } from '@ngneat/transloco';
import { Web3DViewer } from '@technology/web3d';
import { cloneDeep } from 'lodash';
import { Observable, Subject, combineLatest } from 'rxjs';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AssemblyItemsUpdateMonitor, UPDATE_STATUS } from '../../services/assembly-items-update-monitor';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
})
export class AssemblyBuilderComponent implements OnInit, OnDestroy, AfterViewInit, CanComponentDeactivate {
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
  isEditingAssemblyItem = false;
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
      .subscribe((access3DViewer) => (this.access3DViewer = access3DViewer));

    this.breadCrumbs = this.setupBreadCrumb();

    this.assetManager.assemblyItemsUpdated();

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

  ngAfterViewInit(): void {
    this.add3dViewer();
  }

  add3dViewer() {
    if (this.viewerParent && this.viewerParent.nativeElement && this.viewer instanceof Node) {
      this.viewerParent.nativeElement.appendChild(this.viewer);

      //temporary fix - the viewer needs to be appended before the grid can be fit to the view
      setTimeout(() => {
        this.assetManager.fitGridToView();
      }, 1);
    }
  }

  ngOnInit() {
    this.viewer = this.assetManager.getViewer();

    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.selectedAssembly$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([items, assembly]) => {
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

    combineLatest([
      this.assembliesFacade.isEditingAssemblyItem$,
      this.assembliesFacade.isAssemblyItemsGridUpdated$,
      this.assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([editingAssemblyItem, isAssemblyItemsGridUpdated, updateStatusAssemblyItemsGrid]) => {
        this.isEditingAssemblyItem = editingAssemblyItem;

        //save assembly with an invalid value for quantity
        if (updateStatusAssemblyItemsGrid === UPDATE_STATUS.updateFailure) {
          this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
        }
        //save assembly with valid value
        //assembly can be saved only after updatedItems notification from creator (isEditingAssemblyItem is consequently set on false)
        // and after the assembly items data grid has successfully saved the edited item (assemblyItemsUpdateMonitor makes the communication possible between
        // AssemblyBuilderComponent and AssemblyDetailsGridComponent)
        if (
          !editingAssemblyItem &&
          isAssemblyItemsGridUpdated &&
          updateStatusAssemblyItemsGrid === UPDATE_STATUS.updateSuccess
        ) {
          this.assembliesFacade.saveAssembly(this.assemblyName);
        }

        //save assembly when item was only clicked, not edited
        if (
          !editingAssemblyItem &&
          !isAssemblyItemsGridUpdated &&
          updateStatusAssemblyItemsGrid === UPDATE_STATUS.updating
        ) {
          this.assembliesFacade.saveAssembly(this.assemblyName);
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
    //IsSaveAssemblyClicked needed because in case that save btn was clicked isEditingAssemblyItem has to be be false
    //after update notification from creator, but in case that the user is editing multiple items one after another
    //isEditingAssemblyItem has to stay true 
    this.assembliesFacade.setIsSaveAssemblyClicked(true);
    if (this.isEditingAssemblyItem) {
      this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.updating);
    } else {
      this.assembliesFacade.saveAssembly(this.assemblyName);
    }
  }

  onCloseAssembly() {
    if (this.isEditingAssemblyItem) {
      this.hasUnsavedChanges = true;
    }
    //reset all on close
    this.resetUpdateRelatedValuesOnClose();
    this.router.navigate([ROUTE_PATHS.ASSEMBLIES]);
  }

  private resetUpdateRelatedValuesOnClose(){
    this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.none);
    this.assembliesFacade.setIsEditingAssemblyItem(false);
    this.assembliesFacade.setIsAssemblyItemsGridUpdated(false);
    this.assembliesFacade.setIsSaveAssemblyClicked(false);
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
