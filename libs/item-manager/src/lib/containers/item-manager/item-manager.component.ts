import { AreaType } from '../../models/area-type';
import { ItemManagerObject } from './../../models/item-manager.model';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import { Component, OnInit } from '@angular/core';
import { takeWhile, map, delay, skip, filter } from 'rxjs/operators';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { NavigationElement } from 'libs/share/src/lib/models/navigation-list.model';
import {Observable, combineLatest, fromEvent} from 'rxjs';
import { ActiveArea } from '../../models/active-area';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {
  alive = true;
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
  selectedItemId$: Observable<string>;
  itemFilters: string[] = [];
  selectedFilter: string;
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
  private activeArea$: Observable<{ id: string, isItemList: boolean, type: AreaType }>;

  constructor(private itemManagerFacade: ItemManagerFacade, private translocoService: TranslocoService) {
    // The use of the the transloco structural directive is causing components the parent OnInit to be called before the child components are constructed
    // which is not the default angular initalisation process where all child components are constructed before the parent OnInit is called.
    //
    // The delay added below works around this by allowing the parent onit to have completed first.
    this.activeArea$ = this.itemManagerFacade.activeArea$.pipe(
      filter(activeArea => !!activeArea),
      delay(5)
    );
    this.showAddNewButtonNoDropDown$ = this.activeArea$.pipe(
      map((activeArea) => activeArea.type === AreaType.TakeoffLists),
    );
    this.showAddNewButtonWithDropDown$ = this.activeArea$.pipe(
      map((activeArea) => activeArea.type === AreaType.ItemLibrary));

    this.navDataItems = this._navDataItems;
    this.selectedItemId$ = itemManagerFacade.selectedItemId$;
  }

  ngOnInit() {
    this._activeFolderInfo$ = combineLatest([
      this.itemManagerFacade.currentFolderInfo$,
      this.activeArea$
    ]).subscribe(([currentFolder, activeArea]) => {
      this.populateNavItems(currentFolder, activeArea);
    });

    this.itemManagerFacade.selectedItemFilters$
      .pipe(takeWhile(() => this.alive))
      .subscribe(selectedItemFilters => {
        if (selectedItemFilters && selectedItemFilters.length > 0) {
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

  ngAfterViewInit(): void {
    const navPane = document.querySelector('.nav-pane');
    fromEvent(navPane, 'click')
        .subscribe(event =>  {
          // @ts-ignore
          const hasClickedOnItem = event.target.className.includes('item-text item-text-card');
          if (!hasClickedOnItem) {
            this.itemManagerFacade.setSelectedItem(undefined);
          }
        });
  }

  onActivate(componentReference) {
    this.activeComponent = componentReference;
  }

  ngOnDestroy() {
    this.alive = false;
    if (this._activeFolderInfo$) { this._activeFolderInfo$.unsubscribe(); }
  }

  populateNavItems(itemManagerObject: ItemManagerObject, activeArea: ActiveArea) {
    let crumbs = [];
    for (let i = itemManagerObject.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: itemManagerObject.parentFolders[i].name,
        path: (i == itemManagerObject.parentFolders.length - 1) ? '/itemmanager/' : '/itemmanager/' + itemManagerObject.parentFolders[i].id // Path to root uses base path instead of id path
      })
    }

    this.breadcrumbArray = crumbs;
  }

  editButtonClick() {
    this.activeComponent.editItem();
  }

  addNewClicked(addOption?: string) {
    this.activeComponent.clearSelectedItem();
    this.activeComponent.addItem(addOption);
  }

  setSelectedFilter($event) {
    this.itemManagerFacade.setSelectedItemFilter($event);
  }

  deleteButtonClick() {
    this.activeComponent.deleteItem();
  }

  newFolderButtonClick() {
    this.activeComponent.addItem("folder");
  }

  newItemListButtonClick() {
    this.activeComponent.addItem("itemList");
  }

  addNewButtonClick() {
    this.activeComponent.addItem("");
  }

  activeAreaChanged(e){
    this.itemManagerFacade.setSelectedArea(e);
  }
}
