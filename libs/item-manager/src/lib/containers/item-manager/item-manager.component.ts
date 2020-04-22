import { ActiveArea } from '../../models/active-area';
import { ItemManagerObject } from './../../models/item-manager.model';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import { Component, OnInit, EventEmitter, Output, AfterViewInit } from '@angular/core';
import { takeWhile, map, tap, skip, delay } from 'rxjs/operators';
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
  activeArea: ActiveArea;
  activeComponent: ItemManagerChildComponent;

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
    ]
    
    // The current version of angular does not not construct it's child components before starting the initial change detection cycle on the parent.
    // The result of this means we cannot build up a source model that is modified by child components (via their constructor), without breaking the uni-directional flow.
    // As of Angular 9 the parent and it's child components are constructed first, allowing child constructors to add to the model as we are doing and 
    // importantly before any binding at the parent level has been evaluated.
    // The delay works around this by allowing the change detection cycle to have completed before emitting values from the updated model. They can be removed once upgraded to v9.
    this.showAddNewButtonNoDropDown$ =  this.itemManagerFacade.activeArea$.pipe(
      delay(5),
      map((activeArea) => activeArea === ActiveArea.TakeoffLists),
    );
    this.showAddNewButtonWithDropDown$ =  this.itemManagerFacade.activeArea$.pipe(
      delay(5),
      map((activeArea) => activeArea === ActiveArea.ItemLibrary || activeArea === ActiveArea.ItemLists));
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
    componentReference.itemSelected.pipe(
      takeWhile(() => this.alive)
    )
    .subscribe((selectedItem) => {
      this.activeElement = selectedItem;
    });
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

  addNewClicked(addOption?: string) {
    this.activeComponent.addItem(addOption);
  }

  deleteButtonClick() {
    this.activeComponent.deleteItem();
  }
}
