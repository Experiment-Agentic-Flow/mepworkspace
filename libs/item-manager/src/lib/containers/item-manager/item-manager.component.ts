import { ActiveArea } from '../../models/active-area';
import { ItemManagerObject } from './../../models/item-manager.model';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import {Component, OnInit, EventEmitter, Output, ViewChild} from '@angular/core';
import {takeWhile, map, filter} from 'rxjs/operators';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { NavigationElement } from 'libs/share/src/lib/models/navigation-list.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {
  alive = true;
  // activeElement: string;
  listIdFromRoute: string = null;
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  showAddNewButtonNoDropDown$: Observable<boolean>;
  showAddNewButtonWithDropDown$: Observable<boolean>;
  breadcrumbArray = [];
  navDataItems: NavigationElement[];
  activeArea: ActiveArea;
  activeComponent: ItemManagerChildComponent;
  selectedItemId$: Observable<string>;

  constructor(private itemManagerFacade: ItemManagerFacade, private translocoService: TranslocoService) {
    this.navDataItems = [
      {
        path: "/itemmanager",
        name: this.translocoService.translate('sidebar.itemLibrary'),
        area: ActiveArea.ItemLibrary,
        childElements: []
      },
      {
        path: "takeofflists",
        name: this.translocoService.translate('sidebar.takeoffLists'),
        area: ActiveArea.TakeoffLists,
        childElements: []
      }
    ];

    this.selectedItemId$ = this.itemManagerFacade.selectedItemId$;

    this.showAddNewButtonNoDropDown$ =  this.itemManagerFacade.activeArea$.pipe(
      filter(activeArea => activeArea !== null ||activeArea !== undefined),
      map((activeArea) => activeArea === ActiveArea.TakeoffLists)
    );

    this.showAddNewButtonWithDropDown$ =  this.itemManagerFacade.activeArea$.pipe(
      filter(activeArea => activeArea !== null ||activeArea !== undefined),
      map((activeArea) => activeArea === ActiveArea.ItemLibrary)
    );
  }

  ngOnInit() {
    this.itemManagerFacade.currentFolderInfo$
      .pipe(takeWhile(() => this.alive))
      .subscribe(ItemManagerObject => {
        this.populateBreadcrumbs(ItemManagerObject);
      });
  }

  onActivate(componentReference) {
    this.activeComponent = componentReference;
    // componentReference.itemSelected.pipe(
    //   takeWhile(() => this.alive)
    // )
    // .subscribe((selectedItem) => {
    //   this.activeElement = selectedItem;
    // });
  }

  ngOnDestroy() {
    this.alive = false;
  }

  populateBreadcrumbs(ItemManagerObject: ItemManagerObject) {
    let crumbs = [];
    for (let i = ItemManagerObject.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: ItemManagerObject.parentFolders[i].name,
        path: (i == ItemManagerObject.parentFolders.length - 1) ? '/itemmanager/' : '/itemmanager/' + ItemManagerObject.parentFolders[i].id // Path to root uses base path instead of id path
      })
    }

    this.breadcrumbArray = crumbs;
  }

  editButtonClick() {
    this.activeComponent.editItem();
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

  setSelectedNavSideBarItem($event) {
    this.itemManagerFacade.setSelectedArea($event);
  }

  addNewButtonClick() {
    this.activeComponent.addItem("");
  }

  activeAreaChanged(e){
    this.itemManagerFacade.setSelectedArea(e);
  }
}
