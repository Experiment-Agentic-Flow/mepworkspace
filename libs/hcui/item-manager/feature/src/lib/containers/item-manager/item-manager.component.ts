import { ItemManagerObject, BreadCrumb, AreaType, NavigationElement } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Component, OnInit, HostListener, OnDestroy, Inject } from '@angular/core';
import { takeWhile, filter, take, withLatestFrom } from 'rxjs/operators';
import { TranslocoService, getBrowserCultureLang } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { ItemManagerFeatureConfig } from '../../config/item-manager-feature.config';
import { RegionIndustries } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';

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
  isItemListActive: boolean;
  isFavoritesActive: boolean;
  isItemLibraryActive: boolean;
  showNavSidebar: boolean;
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
  isItemList: boolean;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    @Inject(ItemManagerFeatureConfig) private itemManagerFeatureConfig: ItemManagerFeatureConfig,
  ) {
    this.selectedItemId$ = itemManagerFacade.selectedItemId$;
    this.breadCrumbs$ = itemManagerFacade.breadCrumbs$.pipe(filter((breadcrumbs) => !!breadcrumbs));

    this.header$ = itemManagerFacade.header$;

    //Clear the selected estimate when Item manager is opened,this will stop other functions trying to read the selected estimate instead of the selected favorite or custom item.
    this.stateService.clearSelectedEstimate();
  }

  ngOnInit() {
    this.navDataItems = [
      {
        path: '/mycontent',
        name: this.translocoService.translate('itemManagerFeature.sidebar.itemLibrary'),
        area: AreaType.ItemLibrary,
        childElements: [],
        identifier: 'item-library',
      },
      {
        path: 'favorites',
        name: this.translocoService.translate('itemManagerFeature.sidebar.favoriteLists'),
        area: AreaType.FavoriteLists,
        childElements: [],
      },
    ];

    this.stateService.companySettings$
      .pipe(
        withLatestFrom(this.stateService.accessCraftTableEnabled$),
        takeWhile(() => this.alive)
      )
      .subscribe(([companySettings, accessCraftTableEnabled]) => {

        const regionsIndustriesConfig = this.itemManagerFeatureConfig.regionsIndustriesConfig.regionsIndustries;

        if (accessCraftTableEnabled &&
          this.checkRegionIndustries(
            regionsIndustriesConfig,
            companySettings.region,
            companySettings.selectedIndustries
          )
        ) {
          this.navDataItems.push({
            path: '/assemblies',
            name: this.translocoService.translate('itemManagerFeature.sidebar.assemblyLibrary'),
            area: AreaType.FavoriteLists,
            childElements: [],
          });
        }
      });

    this.header$.pipe(takeWhile(() => this.alive)).subscribe((header) => (this.header = header));
    this.browserLang = getBrowserCultureLang();
  }

  checkRegionIndustries(
    regionsIndustries: RegionIndustries[],
    region: string,
    industries: DiscriminatorIndustry[]
  ): boolean {

    for (let i = 0; i < regionsIndustries.length; i++) {
      if (regionsIndustries[i].region === region) {
        const allIndustries = [industries, regionsIndustries[i].industries];
        //checked if selectedIndustries contains the industries accepted by the application
        const industriesResult = allIndustries.reduce((a, b) => a.filter((c) => b.includes(c)));
        if (industriesResult.length > 0) {
          return true;
        }
      }
    }
    return false;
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

  onActivate(componentReference: ItemManagerChildComponent) {
    // This runs after contentInit but before viewInit, and we can't set these values in onInit.
    // The component and view have not finished updating, so use setTimeout to avoid expression changed error
    setTimeout(() => {
      this.activeComponent = componentReference;
      const currentArea = componentReference.activeArea.type;
      this.isItemList = componentReference.activeArea.isItemList;
      this.isItemListActive = currentArea === AreaType.ItemLists;
      this.isFavoritesActive = [AreaType.FavoriteLists, AreaType.FavoriteItems].includes(currentArea);
      this.isItemLibraryActive = currentArea === AreaType.ItemLibrary;
      this.showNavSidebar = currentArea !== AreaType.ItemLists;
    });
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
