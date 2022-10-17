import {
  AfterContentInit,
  AfterViewChecked,
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { AssembliesFacade, AssetManagerService } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyItem, BaseType } from '@hcworkspace/shared/assemblies/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Web3DViewer } from '@technology/web3d';
import { combineLatest, Observable, Subject } from 'rxjs';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

export const ASSEMBLIES_HIDDEN_ROOT_FOLDER = 'assemblies';

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
})
export class AssemblyBuilderComponent implements OnInit, OnDestroy, AfterViewInit {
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

    this.breadCrumbs = this.setupBreadCrumb();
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

    this.assetManager.updatedItems$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.assembliesFacade.topazItems$))
      .subscribe(([items, topazItems]) => {
        const assemblyItems = [];
        for (const item of items) {
          if (topazItems.findIndex((topazItem) => topazItem.id === item.assemblyItemData.sourceId) === -1) {
            this.assembliesFacade.searchForTopazItems([item.assemblyItemData.sourceId]);
          }

          const assemblyItem: AssemblyItem = {
            id: item.id,
            topazId: item.assemblyItemData.sourceId,
            quantity: item.assemblyItemData.quantity,
            base: item.assemblyItemData.base as BaseType,
          };
          assemblyItems.push(assemblyItem);
        }
        this.assembliesFacade.updateAssemblyItems(assemblyItems);
      });

    // this.assetManager.deletedItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((id) => {
    //   this.assembliesFacade.deleteAssemblyItemSuccess(id);
    // });

    // this.assetManager.updatedItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((item) => {
    //   this.assembliesFacade.updateAssemblyItem(item.id, item.assemblyItemData.quantity);
    // });

    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.selectedAssembly$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([items, assembly]) => {
        this.assemblyItems = items;
        this.assemblyName = this.assemblyName || assembly?.assetName;
        this.isAssemblyValid = this.isValidAssembly();
      });

    this.isSpinnerVisible$ = this.assembliesFacade.isSpinnerVisible$;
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
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.assetManager.clearInMemoryDatabase();
  }
}
