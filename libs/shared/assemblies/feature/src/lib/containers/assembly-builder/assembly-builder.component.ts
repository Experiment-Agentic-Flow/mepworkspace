import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssembliesFacade, AssetManagerService } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Web3DViewer } from '@technology/web3d';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { Router } from '@angular/router';
import { AssemblyBuilderService } from '../../services/assembly-builder.service';

export const ASSEMBLIES_HIDDEN_ROOT_FOLDER = 'assemblies';

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
})
export class AssemblyBuilderComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  viewer: Web3DViewer;
  @ViewChild('viewerParent') viewerParent: ElementRef;

  isAssemblyValid = false;
  breadCrumbs: Breadcrumb[];
  selectedFolderPath: string;
  currentCustomerId: string;
  assemblyName: string;
  isRowInserted = false;
  assemblyItems: AssemblyItem[];

  constructor(
    private assetManager: AssetManagerService,
    private assembliesFacade: AssembliesFacade,
    private stateService: StateService,
    private router: Router,
    private assemblyBuilderService: AssemblyBuilderService
  ) {
    this.assembliesFacade.selectedFolder$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((folder) => (this.selectedFolderPath = folder?.path));
    this.stateService.selectedCustomerId$
      .pipe(take(1))
      .subscribe((customerId) => (this.currentCustomerId = customerId));

    this.breadCrumbs = this.setupBreadCrumb();
  }

  ngOnInit() {
    this.viewer = this.assetManager.getViewer();
    this.assetManager.fitGridToView().then(() => {
      if (this.viewerParent && this.viewerParent.nativeElement) {
        this.viewerParent.nativeElement.appendChild(this.viewer);
      }
    });
    this.assembliesFacade.assemblyItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
      this.assemblyItems = items;
    });
    this.assembliesFacade.selectedAssembly$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((assembly) => (this.assemblyName = assembly?.assemblyDescription));
    if (this.assemblyItems.length !== 0 && this.assemblyName) {
      this.isAssemblyValid = true;
    }
  }

  onValidateAssembly(e) {
    this.isAssemblyValid = e;
  }

  onAddAssemblyName(e) {
    this.assemblyName = e;
    if (this.assemblyItems.length !== 0) {
      this.isAssemblyValid = true;
    } else {
      this.isAssemblyValid = this.isRowInserted;
    }
  }
  onRowInserted(e) {
    this.isRowInserted = e;
    if (this.assemblyName) {
      this.isAssemblyValid = true;
    }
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
    let pathToFilterOut = this.currentCustomerId.concat('/', ASSEMBLIES_HIDDEN_ROOT_FOLDER);
    const indexToRemoveFrom = this.selectedFolderPath.indexOf(pathToFilterOut) + pathToFilterOut.length;

    return this.selectedFolderPath.slice(indexToRemoveFrom + 1);
  }

  onSaveAssembly() {
    this.assembliesFacade.saveAssembly(this.assemblyName);
  }

  onCloseAssembly() {
    this.router.navigate([ASSEMBLIES_HIDDEN_ROOT_FOLDER]);
    this.assemblyBuilderService.closeAssemblyBuilder(true);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
