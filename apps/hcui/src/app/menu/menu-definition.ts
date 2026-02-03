import { Injectable, Signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlags } from '../../hcui-flags';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  readonly quotesEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.DEV_TruEst_Quotes);
  readonly costAllocationEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_CostAllocation
  );
  readonly bidBreakdownEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_BidBreakdown);

  constructor(
    private translocoService: TranslocoService,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  estimates(): Menu {
    return {
      id: 'menuEstimates',
      text: this.translocoService.translate('leftNavigation.estimates'),
      link: '/estimates',
      icon: 'icon-estimates.svg',
      items: [],
      dataProductId: 'estimatesTab',
    };
  }

  estimatesHome(): Menu {
    return {
      id: 'menuEstimates',
      text: this.translocoService.translate('leftNavigation.estimates'),
      link: '/estimates',
      icon: 'icon-estimates-home.svg',
      items: [],
      dataProductId: 'estimatesTab',
    };
  }

  designations(): Menu {
    return {
      id: 'menuDesignations',
      text: 'Designations',
      link: '/designations',
      icon: 'icon-designations.svg',
      items: [],
      dataProductId: 'designationsTab',
    };
  }

  drawings(): Menu {
    return {
      id: 'menuDrawings',
      text: this.translocoService.translate('leftNavigation.drawings'),
      link: '/drawings',
      icon: 'icon-drawings.svg',
      items: [],
      dataProductId: 'drawingsTab',
    };
  }

  graphicalTakeoff(): Menu {
    return {
      id: 'menuGraphicalTakeoff',
      text: this.translocoService.translate('leftNavigation.takeoff'),
      link: '/graphical-takeoff',
      icon: 'icon-takeoff.svg',
      items: [],
      dataProductId: 'graphicalTakeoffTab',
    };
  }

  estimateTakeoff(): Menu {
    return {
      id: 'menuEstimateTakeoff',
      text: this.translocoService.translate('leftNavigation.takeoff'),
      link: '/estimate-takeoff',
      icon: 'icon-takeoff.svg',
      items: [],
      dataProductId: 'takeoffTab',
    };
  }

  summary(): Menu {
    return {
      id: 'menuSummary',
      text: this.translocoService.translate('leftNavigation.summary'),
      link: '/summary',
      icon: 'icon-summary.svg',
      items: [],
      dataProductId: 'summaryTab',
    };
  }

  assemblies(): Menu {
    return {
      id: 'menuAssemblies',
      text: this.translocoService.translate('leftNavigation.assemblyLibrary'),
      link: '/assemblies',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'assembliesTab',
    };
  }

  favorites(): Menu {
    return {
      id: 'menuFavorites',
      text: this.translocoService.translate('leftNavigation.favoriteLists'),
      link: '/mycontent/favorite-lists',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'favoritesTab',
    };
  }

  companyWBS(): Menu {
    return {
      id: 'menuCompanyWBS',
      text: this.translocoService.translate('leftNavigation.companyWBS'),
      link: '/mycontent/companywbs',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'companyWbsTab',
    };
  }

  itemLibrary(): Menu {
    return {
      id: 'menuItemLibrary',
      text: this.translocoService.translate('leftNavigation.itemLibrary'),
      link: '/mycontent/item-library',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'itemLibraryTab',
    };
  }

  myContent(): Menu {
    return {
      id: 'menuMycontent',
      text: this.translocoService.translate('leftNavigation.myContent'),
      link: '/mycontent',
      icon: 'icon-mycontent.svg',
      items: [this.itemLibrary(), this.favorites(), this.assemblies(), this.companyWBS()],
      dataProductId: 'myContentTab',
    };
  }

  myDistributors(): Menu {
    return {
      id: 'menuMyDistributors',
      text: this.translocoService.translate('leftNavigation.myDistributors'),
      link: '/mydistributors',
      icon: 'icon-my-distributors.svg',
      items: [],
      dataProductId: 'myDistributorsTab',
    };
  }

  contacts(): Menu {
    return {
      id: 'menuContacts',
      text: this.translocoService.translate('leftNavigation.contacts'),
      link: '/contacts',
      icon: 'icon-contacts.svg',
      items: [],
      dataProductId: 'contactsTab',
    };
  }

  settings(): Menu {
    return {
      id: 'menuSettings',
      text: this.translocoService.translate('leftNavigation.settings'),
      link: '/settings',
      icon: 'icon-settings.svg',
      items: [],
      dataProductId: 'settingsTab',
    };
  }

  labor(): Menu {
    return {
      id: 'menuLabor',
      text: this.translocoService.translate('leftNavigation.labor'),
      link: '/estimate-closeout/labor',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'laborTab',
    };
  }

  prelims(): Menu {
    return {
      id: 'menuGeneralExpenses',
      text: this.translocoService.translate('leftNavigation.generalExpenses'),
      link: '/estimate-closeout/general-expenses',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'generalExpensesTab',
    };
  }

  rentalEquipment(): Menu {
    return {
      id: 'menuRentalEquipment',
      text: this.translocoService.translate('leftNavigation.rentalEquipment'),
      link: '/estimate-closeout/rental-equipment',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'rentalEquipmentTab',
    };
  }

  subContractors(): Menu {
    return {
      id: 'menuSubContractors',
      text: this.translocoService.translate('leftNavigation.subContractors'),
      link: '/estimate-closeout/sub-contractors',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'subContractorsTab',
    };
  }

  quotes(): Menu {
    return {
      id: 'menuQuotes',
      text: this.translocoService.translate('leftNavigation.quotes'),
      link: '/estimate-closeout/quotes',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'quotesTab',
    };
  }

  finalPricing(): Menu {
    return {
      id: 'menuFinalPricing',
      text: this.translocoService.translate('leftNavigation.finalPricing'),
      link: '/estimate-closeout/final-pricing',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'finalPricingTab',
    };
  }

  costAllocation(): Menu {
    return {
      id: 'menuCostAllocation',
      text: this.translocoService.translate('leftNavigation.costAllocation'),
      link: '/estimate-closeout/cost-allocation',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'costAllocationTab',
    };
  }

  bidBreakdown(): Menu {
    return {
      id: 'menuBidBreakdown',
      text: this.translocoService.translate('leftNavigation.bidBreakdowns'),
      link: '/estimate-closeout/bid-breakdowns',
      icon: 'icon-submenu.svg',
      items: [],
      dataProductId: 'bidBreakdownTab',
    };
  }

  closeout(): Menu {
    const baseMenuItems: Menu[] = [this.labor(), this.rentalEquipment(), this.prelims(), this.subContractors()];

    const menuItems: Menu[] = this.quotesEnabled()
      ? [...baseMenuItems, this.quotes(), this.finalPricing()]
      : [...baseMenuItems, this.finalPricing()];

    if (this.bidBreakdownEnabled()) {
      menuItems.push(this.bidBreakdown());
    }

    if (this.costAllocationEnabled()) {
      menuItems.push(this.costAllocation());
    }

    return {
      id: 'menuCloseout',
      text: this.translocoService.translate('leftNavigation.closeout'),
      link: '/estimate-closeout',
      icon: 'icon-closeout.svg',
      items: menuItems,
      dataProductId: 'closeoutTab',
    };
  }

  oldCloseout(): Menu {
    return {
      id: 'menuCloseout',
      text: this.translocoService.translate('leftNavigation.closeout'),
      link: '/closeout',
      icon: 'icon-closeout.svg',
      items: [],
      dataProductId: 'closeoutTab',
    };
  }

  attachments(): Menu {
    return {
      id: 'menuDocumentManager',
      text: this.translocoService.translate('leftNavigation.attachments'),
      link: '/attachments',
      icon: 'icon-document-manager.svg',
      items: [],
      dataProductId: 'attachmentsTab',
    };
  }

  projects(): Menu {
    return {
      id: 'menuProjects',
      text: this.translocoService.translate('leftNavigation.projects'),
      link: '/projects',
      icon: 'icon-project.svg',
      items: [],
      dataProductId: 'projectsTab',
    };
  }

  allEstimates(): Menu {
    return {
      id: 'menuAllEstimates',
      text: this.translocoService.translate('leftNavigation.allEstimates'),
      link: '/all-estimates',
      icon: 'icon-all-estimates.svg',
      items: [],
      dataProductId: 'allEstimatesTab',
    };
  }

  estimateWBS(): Menu {
    return {
      id: 'menuEstimateWBS',
      text: this.translocoService.translate('leftNavigation.estimateWBS'),
      link: '/estimatewbs',
      icon: 'icon-filter-list.svg',
      items: [],
      dataProductId: 'estimateWbsTab',
    };
  }

  separator(): Menu {
    return <any>{
      isSeparator: true,
    };
  }
}
