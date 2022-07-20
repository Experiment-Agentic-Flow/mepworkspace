import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssembliesFacade, AssetManagerService } from '@hcworkspace/shared/assemblies/data-access';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

export const ASSEMBLIES_HIDDEN_ROOT_FOLDER = 'assemblies'

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
})
export class AssemblyBuilderComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  viewer: any;
  @ViewChild('viewerParent') viewerParent: ElementRef;

  isAssemblyValid = true;
  breadCrumbs: Breadcrumb[];
  selectedFolderPath: string;
  currentCustomerId: string;

  constructor(private assetManager: AssetManagerService, private assembliesFacade: AssembliesFacade, private stateService: StateService) {
    this.assembliesFacade.selectedFolder$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(folder =>
        this.selectedFolderPath = folder?.path
      );
    this.stateService.selectedCustomerId$.pipe(take(1)).subscribe(customerId => this.currentCustomerId = customerId);

    this.breadCrumbs = this.setupBreadCrumb();
  }

  async ngOnInit() {
    await this.assetManager.init();
    this.viewer = this.assetManager.getViewer();
    await this.assetManager.fitGridToView();
    if (this.viewerParent && this.viewerParent.nativeElement) {
      this.viewerParent.nativeElement.appendChild(this.viewer);
    }
  }

  onValidateAssembly(e) {
    this.isAssemblyValid = e;
  }

  setupBreadCrumb() {
    if (!this.selectedFolderPath) return null;

    let foldersList: string[] = this.selectedFolderPath.split('/');
    this.filterFoldersFromRoot(foldersList);

    let breadcrumbFolders = [];
    foldersList.forEach(folder => {
      breadcrumbFolders.push({ name: folder, path: null })
    });

    return breadcrumbFolders;
  }

  filterFoldersFromRoot(foldersList: string[]) {
    for (let i = 0; i < foldersList.length; i++) {
      if (foldersList[i] === this.currentCustomerId && foldersList[i + 1] === ASSEMBLIES_HIDDEN_ROOT_FOLDER) {
        foldersList.splice(0, i + 2); //remove all folders from the begining of the list, including 'assemblies' folder which is on next position
        break;
      }
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
