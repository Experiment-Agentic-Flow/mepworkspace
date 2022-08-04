import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssembliesFacade, AssetManagerService } from '@hcworkspace/shared/assemblies/data-access';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Web3DViewer } from '@technology/web3d';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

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

  isAssemblyValid = true;
  breadCrumbs: Breadcrumb[];
  selectedFolderPath: string;
  currentCustomerId: string;

  constructor(
    private assetManager: AssetManagerService,
    private assembliesFacade: AssembliesFacade,
    private stateService: StateService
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
  }

  onValidateAssembly(e) {
    this.isAssemblyValid = e;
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
