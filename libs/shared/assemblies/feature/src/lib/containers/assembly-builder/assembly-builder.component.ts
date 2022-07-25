import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssembliesFacade, AssetManagerService } from '@hcworkspace/shared/assemblies/data-access';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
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

  async ngOnInit() {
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

  async createAssembly() {
    await this.assetManager.createAssembly();

    const topazId1 = '64d06165-c68a-40e5-884b-932e0648d204';
    const metadata: Map<string, any> = new Map();
    metadata.set('itemDescription', 'Item description 1');
    metadata.set('size', '1/2');
    metadata.set('base', 'Cnt');
    metadata.set('quantity', 1);
    metadata.set('price', 250);
    metadata.set('labor', 12);
    metadata.set('priceLaborUnit', 10);

    const id1 = this.assetManager?.addItem(
      {
        binaryUrl: '',
        id: topazId1,
        name: 'firstElement',
        owner: 'Jon Doe',
        creationDate: '0001-01-01T00:00:00Z',
      },
      undefined,
      metadata
    );

    const topazId2 = 'a30a99ed-0631-4885-b17f-20dd71f9dd0d';
    const metadata2: Map<string, any> = new Map();
    metadata2.set('itemDescription', 'Item description 2');
    metadata2.set('size', '1/3');
    metadata2.set('base', 'Cnt');
    metadata2.set('quantity', 1);
    metadata2.set('price', 150);
    metadata2.set('labor', 6);
    metadata2.set('priceLaborUnit', 9);

    const id2 = this.assetManager?.addItem(
      {
        binaryUrl: '',
        id: topazId2,
        name: 'secondElement',
        owner: 'Jane Doe',
        creationDate: '0001-02-01T00:00:00Z',
      },
      undefined,
      metadata2
    );
  }

  async saveAssembly() {
    await this.createAssembly();

    const accessToken = 'accessToken';

    await this.assetManager.saveAssembly('assembly', this.selectedFolderPath, 'Adela Duna', accessToken);
  }
}
