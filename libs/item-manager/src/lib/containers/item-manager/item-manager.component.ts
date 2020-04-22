import { AreaType } from '../../models/area-type';
import { ItemManagerObject } from './../../models/item-manager.model';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { takeWhile, map } from 'rxjs/operators';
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
  showAddNewButton = false;
  breadcrumbArray = [];
  navDataItems: NavigationElement[];
  activeArea: AreaType;
  activeComponent: ItemManagerChildComponent;
  _activeFolderInfo$: any;
  selectedItemId$ : Observable<string>;

  constructor(private itemManagerFacade: ItemManagerFacade, private translocoService: TranslocoService) {
    this.navDataItems = [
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

    this.selectedItemId$ = itemManagerFacade.selectedItemId$;
  }

  ngOnInit() {
    this._activeFolderInfo$ = combineLatest([
      this.itemManagerFacade.currentFolderInfo$,
      this.itemManagerFacade.activeArea$
    ]).subscribe(([currentFolder, activeArea]) => {
      this.showAddNewButton = activeArea && activeArea.type !== AreaType.ItemLists;
      this.populateBreadcrumbs(currentFolder, activeArea);
    });

    // this.itemManagerFacade.currentFolderInfo$
    //   .pipe(takeWhile(() => this.alive))
    //   .subscribe(ItemManagerObject => {
    //     this.populateBreadcrumbs(ItemManagerObject);
    //   });

    // this.itemManagerFacade.activeArea$.pipe(
    //   takeWhile(() => this.alive))
    //   .subscribe((activeArea) => {
    //     this.showAddNewButton = activeArea !== ActiveArea.ItemLists;
    //   });
  }

  onActivate(componentReference) {
    this.activeComponent = componentReference;
    componentReference.itemSelected.pipe(takeWhile(() => this.alive)).subscribe(selectedItem => {
      this.activeElement = selectedItem;
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }

  populateBreadcrumbs(itemManagerObject: ItemManagerObject, activeArea: ActiveArea) {
    let crumbs = [];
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
        crumbs.push({ name: child.name, path: '' });
      }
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
    this.activeComponent.addItem('folder');
  }

  newItemListButtonClick() {
    this.activeComponent.addItem('itemList');
  }

  setSelectedNavSideBarItem($event) {
    this.itemManagerFacade.setSelectedArea($event);
  }
}
