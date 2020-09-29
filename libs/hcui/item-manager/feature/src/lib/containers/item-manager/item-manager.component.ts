import { Router } from '@angular/router';
import { AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerObject, BreadCrumb } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Component, OnInit, HostListener } from '@angular/core';
import { takeWhile, map, delay,  filter } from 'rxjs/operators';
import { TranslocoService, getBrowserCultureLang } from '@ngneat/transloco';
import { ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { NavigationElement } from 'libs/share/src/lib/models/navigation-list.model';
import { Observable } from 'rxjs';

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
  selectedItemId$: Observable<string>;
  header$: Observable<string>;
  breadCrumbs$: Observable<BreadCrumb[]>;
  itemFilters: string[] = [];
  selectedFilter: string;
  header : string;
  sidePanelOpen = false;

  _navDataItems: NavigationElement[] = [
    {
      path: '/itemmanager',
      name: this.translocoService.translate('sidebar.itemLibrary'),
      area: AreaType.ItemLibrary,
      childElements: [],
      identifier: "item-library"
    },
    {
      path: 'takeofflists',
      name: this.translocoService.translate('sidebar.takeoffLists'),
      area: AreaType.TakeoffLists,
      childElements: []
    }
  ];
  browserLang: string;
  private activeArea$: Observable<{ id: string, isItemList: boolean, type: AreaType }>;


  constructor(private itemManagerFacade: ItemManagerFacade,
              private translocoService: TranslocoService,
              private router: Router) {
    // The use of the the transloco structural directive results in the change detection cycle starting before any of it's child components are constructed.
    // The reason looks to be transloco delaying the initilization process until the translations are loaded. It then kicks of the change detection cycle itself.
    // This differs from the default angular initalization process where all child components are constructed before the change detection cycle is kicked off.
    //
    // The delay added below works around this by allowing the cycle to have completed before propgating additional updates.
    // To avoid having to do this we would need to move the setting of the active area out of the child constructor and base it on the route instead so it feeds in from the top level.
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
      filter(breadcrumbs => !!breadcrumbs),
      delay(5)
    );

    this.header$ = itemManagerFacade.header$;
  }

  isItemListUrl = () => this.router.url.includes('/itemmanager/lists/');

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

    this.header$.pipe(takeWhile(() => this.alive)).subscribe(header => this.header = header);

    this.browserLang = getBrowserCultureLang();
  }

  ngAfterViewInit(): void {
  }

  onActivate(componentReference) {
    this.activeComponent = componentReference;
  }

  ngOnDestroy() {
    this.alive = false;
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

  createCustomItem() {
    if (!this.sidePanelOpen) {
      this.itemManagerFacade.openCreateCustomItemModal();
    } else {
      this.itemManagerFacade.closeCreateCustomItemModal();
    }
    this.sidePanelOpen = !this.sidePanelOpen;
  }

  @HostListener('document:mousedown', ["$event.target.attributes.getNamedItem('data-dismiss')"])
  mousedown(event) {
    if(event && event.value === 'selected') {
      this.itemManagerFacade.setSelectedItem(undefined);
      this.activeComponent.clearSelectedItem();
    }
  }
}
