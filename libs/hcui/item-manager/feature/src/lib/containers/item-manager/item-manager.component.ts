import { Router } from '@angular/router';
import { ItemManagerObject, BreadCrumb, AreaType, NavigationElement } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { takeWhile, map, delay, filter } from 'rxjs/operators';
import { TranslocoService, getBrowserCultureLang } from '@ngneat/transloco';
import { combineLatest, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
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
  
  private activeArea$: Observable<{ id: string; isItemList: boolean; type: AreaType }>;
  isNewApplicationNavigationEnabled$: Observable<boolean>;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private router: Router
  ) {

    // NOTE: the code below including activeArea$ and observables that are based on activeArea$ is getting complicated. 
    // Seems we could simplify this (along with the template code) by using activecomponent.activeArea, or if we need observalbes do one subscribe in the code
    // Also the use of delay() seems unessary and makes testing extra challenging would be good if we can remove those
    // https://jira.trimble.tools/browse/HON-11056

    // The use of the the transloco structural directive results in the change detection cycle starting before any of it's child components are constructed.
    // The reason looks to be transloco delaying the initilization process until the translations are loaded. It then kicks of the change detection cycle itself.
    // This differs from the default angular initalization process where all child components are constructed before the change detection cycle is kicked off.
    //
    // The delay added below works around this by allowing the cycle to have completed before propgating additional updates.
    // To avoid having to do this we would need to move the setting of the active area out of the child constructor and base it on the route instead so it feeds in from the top level.
    this.activeArea$ = this.itemManagerFacade.activeArea$.pipe(
      filter((activeArea) => !!activeArea),
      delay(5)
    );

    this.isItemListActive$ = this.activeArea$.pipe(map((activeArea) => activeArea.type === AreaType.ItemLists));
    this.isFavoritesActive$ = this.activeArea$.pipe(map((activeArea) => [AreaType.FavoriteLists, AreaType.FavoriteItems].includes(activeArea.type)));
    this.isItemLibraryActive$ = this.activeArea$.pipe(map((activeArea) => activeArea.type === AreaType.ItemLibrary));
    this.showNavSidebar$ = this.activeArea$.pipe(map((activeArea) => activeArea.type !== AreaType.ItemLists));

    this.selectedItemId$ = itemManagerFacade.selectedItemId$;
    this.breadCrumbs$ = itemManagerFacade.breadCrumbs$.pipe(
      filter((breadcrumbs) => !!breadcrumbs),
      delay(5)
    );

    this.header$ = itemManagerFacade.header$;
    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;

    //Clear the selected estimate when Item manager is opened,this will stop other functions trying to read the selected estimate instead of the selected favorite or custom item.
    this.stateService.clearSelectedEstimate();
  }

  ngOnInit() {
    this.stateService.featureFavoriteListMgmt$.pipe(takeWhile(() => this.alive)).subscribe((flag) => {
      this.navDataItems = [
        {
          path: '/mycontent',
          name: this.translocoService.translate('sidebar.itemLibrary'),
          area: AreaType.ItemLibrary,
          childElements: [],
          identifier: 'item-library',
        },
      ];
      if (flag) {
        this.navDataItems.push({
          path: 'favorites',
          name: this.translocoService.translate('sidebar.favoriteLists'),
          area: AreaType.FavoriteLists,
          childElements: [],
        });
      }
    });

    this.header$.pipe(takeWhile(() => this.alive)).subscribe((header) => (this.header = header));
    this.browserLang = getBrowserCultureLang();
  }

  ngAfterViewInit(): void {}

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
