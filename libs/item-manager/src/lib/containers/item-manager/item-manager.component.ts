import { AreaType } from '../../models/area-type';
import { ItemManagerObject } from './../../models/item-manager.model';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import { Component, OnInit } from '@angular/core';
import { takeWhile, map, delay, skip, filter } from 'rxjs/operators';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { NavigationElement } from 'libs/share/src/lib/models/navigation-list.model';
import { Observable, combineLatest } from 'rxjs';
import { ActiveArea } from '../../models/active-area';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {
  alive = true;
  activeElement: string;
  listIdFromRoute: string = null;
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  showAddNewButtonNoDropDown$: Observable<boolean>;
  showAddNewButtonWithDropDown$: Observable<boolean>;
  breadcrumbArray = [];
  navDataItems: NavigationElement[];
  activeArea: AreaType;
  activeComponent: ItemManagerChildComponent;
  _activeFolderInfo$: any;
  selectedItemId$ : Observable<string>;
  itemFilters : string[];
  selectedFilter :string;
  header: string = null;
  _navDataItems: NavigationElement[] = [
    {
      path: '/itemmanager',
      name: this.translocoService.translate('sidebar.itemLibrary'),
      area: AreaType.ItemLibrary,
      childElements: []
    },
    {
      path: 'takeofflists',
      name: this.translocoService.translate('sidebar.takeoffLists'),
      area: AreaType.TakeoffLists,
      childElements: []
    }
  ];

  constructor(private itemManagerFacade: ItemManagerFacade, private translocoService: TranslocoService) {
    // The current version of angular does not not construct it's child components before starting the initial change detection cycle on the parent.
    // The result of this means we cannot build up a model that is being updated by child components as it breaks the uni-directional flow off things.
    // As of Angular 9 the parent along with it's child components are constructed first, allowing child components (via constructors) to add to the model,
    // before any bindings at the parent level are evaluated.
    //
    // The delay added below works around this by allowing the change detection cycle to have completed before emitting values from the updated model 
    // and should be removed after upgrade.
    const activeArea$ = this.itemManagerFacade.activeArea$.pipe(
      filter(activeArea => !!activeArea), 
      delay(5)  // This delay can be removed once upgraded to v9.
    );
    this.showAddNewButtonNoDropDown$ =   activeArea$.pipe(
      map((activeArea) => activeArea.type === AreaType.TakeoffLists),
    );
    this.showAddNewButtonWithDropDown$ = activeArea$.pipe(
      map((activeArea) => activeArea.type === AreaType.ItemLibrary));

    this.navDataItems = this._navDataItems;
    this.selectedItemId$ = itemManagerFacade.selectedItemId$;

    this._activeFolderInfo$ = combineLatest([
      this.itemManagerFacade.currentFolderInfo$,
      activeArea$
    ]).subscribe(([currentFolder, activeArea]) => {
      this.populateNavItems(currentFolder, activeArea);
    });
  }

  ngOnInit() {

    this.itemManagerFacade.selectedItemFilters$
      .pipe(takeWhile(() => this.alive))
      .subscribe(selectedItemFilters => {
        if(selectedItemFilters && selectedItemFilters.length > 0) {
          this.navDataItems = [];
          this.itemFilters = selectedItemFilters;
        }
        else {
          this.navDataItems = this._navDataItems;
          this.itemFilters = [];
        }
      });

      this.itemManagerFacade.selectedItemFilter$
      .pipe(takeWhile(() => this.alive))
      .subscribe(selectedItemFilter => {
        this.selectedFilter = selectedItemFilter;
      });
  }

  onActivate(componentReference) {
    this.activeComponent = componentReference;
    componentReference.itemSelected.pipe(takeWhile(() => this.alive)).subscribe(selectedItem => {
      this.activeElement = selectedItem;
    });
  }

  ngOnDestroy() {
    this.alive = false;
    if(this._activeFolderInfo$) {this._activeFolderInfo$.unsubscribe();}
  }

  populateNavItems(itemManagerObject: ItemManagerObject, activeArea: ActiveArea) {
    let crumbs = [];
    this.header = null;
    for (let i = itemManagerObject.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: itemManagerObject.parentFolders[i].name,
        path:
          i == itemManagerObject.parentFolders.length - 1
            ? '/itemmanager/'
            : '/itemmanager/' + itemManagerObject.parentFolders[i].id // Path to root uses base path instead of id path
      });
    }

    if (activeArea && activeArea.isItemList) {
      let child = itemManagerObject.childFolders.find(x => x.id === activeArea.id);
      if (child) {
        this.header = child.name;
        crumbs.push({ name: child.name, path: '' });
      }
    }

    this.breadcrumbArray = crumbs;
  }

  editButtonClick() {
    this.activeComponent.editItem();
  }

  addNewClicked(addOption?: string) {
    this.activeComponent.addItem(addOption);
  }

  setSelectedFilter($event) {
    this.itemManagerFacade.setSelectedItemFilter($event);
  }

  deleteButtonClick() {
    this.activeComponent.deleteItem();
  }
}
