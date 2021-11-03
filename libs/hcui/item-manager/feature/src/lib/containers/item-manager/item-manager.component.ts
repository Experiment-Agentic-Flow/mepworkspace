import { ItemManagerObject, BreadCrumb, AreaType, NavigationElement } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { takeWhile, delay, filter } from 'rxjs/operators';
import { TranslocoService, getBrowserCultureLang } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss'],
})
export class ItemManagerComponent implements OnInit, OnDestroy {
  alive = true;
  listIdFromRoute: string = null;
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  isItemListActive$: Observable<boolean>;
  isFavoritesActive$: Observable<boolean>;
  isItemLibraryActive$: Observable<boolean>;
  showNavSidebar$: Observable<boolean>;
  breadcrumbArray = [];
  navDataItems: NavigationElement[];
  activeArea: AreaType;
  activeComponent: ItemManagerChildComponent;
  selectedItemId$: Observable<string>;
  header$: Observable<string>;
  breadCrumbs$: Observable<BreadCrumb[]>;
  itemFilters: string[] = [];
  header: string;
  browserLang: string;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {

    this.itemManagerFacade.activeArea$
    .pipe(
      takeWhile(() => this.alive),
      filter((activeArea) => !!activeArea)
    )
    .subscribe(activeArea => {      
      this.isItemListActive$ =  of(activeArea.type === AreaType.ItemLists);
      this.isFavoritesActive$ = of([AreaType.FavoriteLists, AreaType.FavoriteItems].includes(activeArea.type));
      this.isItemLibraryActive$ = of(activeArea.type === AreaType.ItemLibrary);
      this.showNavSidebar$ = of(activeArea.type !== AreaType.ItemLists)
    });

    this.selectedItemId$ = itemManagerFacade.selectedItemId$;
    this.breadCrumbs$ = itemManagerFacade.breadCrumbs$.pipe(
      filter((breadcrumbs) => !!breadcrumbs)
    );

    this.header$ = itemManagerFacade.header$;

    //Clear the selected estimate when Item manager is opened,this will stop other functions trying to read the selected estimate instead of the selected favorite or custom item.
    this.stateService.clearSelectedEstimate();
  }

  ngOnInit() {
    this.navDataItems = [
      {
        path: '/mycontent',
        name: this.translocoService.translate('sidebar.itemLibrary'),
        area: AreaType.ItemLibrary,
        childElements: [],
        identifier: 'item-library',
      },
      {
        path: 'favorites',
        name: this.translocoService.translate('sidebar.favoriteLists'),
        area: AreaType.FavoriteLists,
        childElements: [],
      }
    ];

    this.header$.pipe(takeWhile(() => this.alive)).subscribe((header) => (this.header = header));
    this.browserLang = getBrowserCultureLang();
  }

  onActionItemClicked(action: string) {
    switch (action) {
      case 'create': {
        this.addNewClicked();
        break;
      }
      case 'edit': {
        this.editButtonClick();
        break;
      }
      case 'delete': {
        this.deleteButtonClick();
        break;
      }
      case 'importList': {
        this.activeComponent.importFiles();
        break;
      }
      default: {
        break;
      }
    }
  }

  onActivate(componentReference) {
    this.activeComponent = componentReference;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  editButtonClick() {
    this.activeComponent.editItem();
  }

  addNewClicked(addOption?: string) {
    this.activeComponent.addItem(addOption);
  }

  deleteButtonClick() {
    this.activeComponent.deleteItem();
  }

  @HostListener('document:mousedown', ["$event.target.attributes.getNamedItem('data-dismiss')"])
  mousedown(event) {
    if (this.activeComponent.activeArea.type === AreaType.ItemLibrary) {
      if (event && event.value === 'selected') {
        this.itemManagerFacade.setSelectedItem(undefined);
        this.activeComponent.clearSelectedItem();
      }
    }
  }
}
