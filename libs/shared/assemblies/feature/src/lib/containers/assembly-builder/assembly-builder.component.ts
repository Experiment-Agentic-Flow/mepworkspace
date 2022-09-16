import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  AssembliesFacade,
  AssemblyBuilderService,
  AssetManagerService,
} from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyItem, TopazItem } from '@hcworkspace/shared/assemblies/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Web3DViewer } from '@technology/web3d';
import { combineLatest, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { Router } from '@angular/router';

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
    this.assetManager.subscribeItemInserted();
    this.assetManager.subscribeItemDeleted();
    combineLatest([this.assetManager.addedItem$, this.assembliesFacade.topazItems$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([item, topazItems]) => {
        const assemblyItem: AssemblyItem = {
          id: item.id,
          topazId: item.topazId,
          quantity: 1,
          base: 'Count',
        };

        if (topazItems.findIndex((topazItem) => topazItem.id === item.topazId) === -1) {
          this.assembliesFacade.searchForTopazItems([item.topazId]);
        }

        //TODO: remove when individual items in the assembly will be gathered from topaz, HON-16439
        const topazItem: TopazItem = {
          id: item.topazId,
          itemDescription: item.name,
          size: item.metadata.get('size')?.toString(),
          price: Number(item.metadata.get('price')),
          labor: Number(item.metadata.get('labor')),
          priceLaborUnit: Number(item.metadata.get('priceLaborUnit')),
        };
        this.assembliesFacade.addAssemblyItem(assemblyItem);
        //TODO: remove when individual items in the assembly will be gathered from topaz, HON-16439
        this.assembliesFacade.addTopazItem(topazItem);
      });

    // this.assetManager.addedItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((item) => {
    //   const assemblyItem: AssemblyItem = {
    //     id: item.id,
    //     topazId: item.topazId,
    //     quantity: 1,
    //     base: 'Count',
    //   };

    //   //TODO: remove when individual items in the assembly will be gathered from topaz, HON-16439
    //   const topazItem: TopazItem = {
    //     id: item.topazId,
    //     itemDescription: item.name,
    //     size: item.metadata.get('size')?.toString(),
    //     price: Number(item.metadata.get('price')),
    //     labor: Number(item.metadata.get('labor')),
    //     priceLaborUnit: Number(item.metadata.get('priceLaborUnit')),
    //   };
    //   this.assembliesFacade.addAssemblyItem(assemblyItem);
    //   //TODO: remove when individual items in the assembly will be gathered from topaz, HON-16439
    //   this.assembliesFacade.addTopazItem(topazItem);
    // });

    this.assetManager.deletedItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((id) => {
      this.assembliesFacade.deleteAssemblyItemSuccess(id);
    });

    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.selectedAssembly$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([items, assembly]) => {
        this.assemblyItems = items;
        this.assemblyName = this.assemblyName || assembly?.assetName;
        this.isAssemblyValid = this.isValidAssembly();
      });
  }

  onValidateAssembly(e) {
    this.isAssemblyValid = e;
  }

  onChangeAssemblyName(e) {
    this.assemblyName = e;
    this.isAssemblyValid = this.isValidAssembly();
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
    let pathToFilterOut = this.currentCustomerId.concat('/', ASSEMBLIES_HIDDEN_ROOT_FOLDER);
    const indexToRemoveFrom = this.selectedFolderPath.indexOf(pathToFilterOut) + pathToFilterOut.length;

    return this.selectedFolderPath.slice(indexToRemoveFrom + 1);
  }

  onSaveAssembly() {
    this.assembliesFacade.saveAssembly(this.assemblyName);
  }

  onCloseAssembly() {
    this.router.navigate([ASSEMBLIES_HIDDEN_ROOT_FOLDER]);
    this.assemblyBuilderService.restoreFolderTreeSelection(true);
    this.assemblyBuilderService.restoreAssembliesSelection(true);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.assetManager.clearInMemoryDatabase();
  }
}
