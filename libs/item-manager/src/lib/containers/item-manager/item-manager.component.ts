import { AreaType } from '../../models/area-type';
import { ItemManagerObject, BreadCrumb } from './../../models/item-manager.model';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import { Component, OnInit } from '@angular/core';
import { takeWhile, map, delay, skip, filter, tap } from 'rxjs/operators';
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
  header$: Observable<string>;
  breadCrumbs$: Observable<BreadCrumb[]>;
  itemFilters: string[] = [];
  selectedFilter: string;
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
    this.breadCrumbs$ = itemManagerFacade.breadCrumbs$.pipe(
      tap((crumb) => console.log(crumb))
    );
    this.header$ = itemManagerFacade.header$.pipe(
      tap(() => console.log)
    );

  }

  ngOnInit() {  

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

  onActivate(componentReference) {
    this.activeComponent = componentReference;
  }

  ngOnDestroy() {
    this.alive = false;
    if (this._activeFolderInfo$) { this._activeFolderInfo$.unsubscribe(); }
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
}
