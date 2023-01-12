import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  AssembliesFacade,
  ASSEMBLIES_HIDDEN_ROOT_FOLDER,
  AssetManagerService,
  ROUTE_PATHS,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyItem, BaseType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { combineLatest, Observable, Subject } from 'rxjs';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { Router } from '@angular/router';
import { StateService } from '../../application-services/state.service';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { Web3DViewer } from '@technology/web3d';

export const ASSEMBLIES_HIDDEN_ELECTRICAL_FOLDER = DiscriminatorIndustry.Electrical;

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

  constructor(
    private assetManager: AssetManagerService,
    private assembliesFacade: AssembliesFacade,
    private stateService: StateService,
    private router: Router
  ) {
    this.assembliesFacade.selectedFolder$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((folder) => (this.selectedFolderPath = folder?.path));
    this.stateService.selectedCustomerId$
      .pipe(take(1))
      .subscribe((customerId) => (this.currentCustomerId = customerId));
    this.stateService.access3DViewer$
      .pipe(take(1))
      .subscribe((access3DViewer) => (this.access3DViewer = access3DViewer));

    this.breadCrumbs = this.setupBreadCrumb();
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    let result = false;
    if (this.hasUnsavedChanges) {
      if (window.confirm('Are you sure?')) {
        result = true;
      }
    } else {
      result = true;
    }

    return result;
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
      ASSEMBLIES_HIDDEN_ELECTRICAL_FOLDER
    );
    const indexToRemoveFrom = this.selectedFolderPath.indexOf(pathToFilterOut) + pathToFilterOut.length;

    return this.selectedFolderPath.slice(indexToRemoveFrom + 1);
  }

  onSaveAssembly() {
    this.assembliesFacade.saveAssembly(this.assemblyName);
  }

  onCloseAssembly() {
    this.router.navigate([ROUTE_PATHS.ASSEMBLIES]);
  }

  //use HostListener to ensure that we clearInMemoryDatabase also when close the tab or the browser
  //https://wesleygrimes.com/angular/2019/03/29/making-upgrades-to-angular-ngondestroy.html
  @HostListener('window:beforeunload')
  ngOnDestroy(): void {    
    this.unsubscribe$.next();
    this.assembliesFacade.clearInMemoryDatabase();
  }
}
