import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

import { Menu } from '@hcworkspace/shared/application/navigation/model';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  estimates(): Menu {
    return {
      id: 'menuEstimates',
      text: this.translocoService.translate('leftNavigation.estimates'),
      link: '/estimates',
      icon: 'icon-estimates.svg',
      items: [],
    };
  }

  estimatesHome(): Menu {
    return {
      id: 'menuEstimates',
      text: this.translocoService.translate('leftNavigation.estimates'),
      link: '/estimates',
      icon: 'icon-estimates-home.svg',
      items: [],
    };
  }

  drawings(): Menu {
    return {
      id: 'menuDrawings',
      text: this.translocoService.translate('leftNavigation.drawings'),
      link: '/drawings',
      icon: 'icon-drawings.svg',
      items: [],
      dataProductAttribute: 'drawingsTab',
    };
  }

  systems(): Menu {
    return {
      id: 'menuSystems',
      text: this.translocoService.translate('leftNavigation.systems'),
      link: '/systems',
      icon: 'icon-systems.svg',
      items: [],
    };
  }

  takeoff(): Menu {
    return {
      id: 'menuTakeoff',
      text: this.translocoService.translate('leftNavigation.takeoff'),
      link: '/takeoff',
      icon: 'icon-takeoff.svg',
      items: [],
    };
  }

  ticksheet(): Menu {
    return {
      id: 'menuTicksheet',
      text: this.translocoService.translate('leftNavigation.takeoff'),
      link: '/ticksheet',
      icon: 'icon-takeoff.svg',
      items: [],
    };
  }

  graphicalTakeoff(): Menu {
    return {
      id: 'menuGraphicalTakeoff',
      text: this.translocoService.translate('leftNavigation.takeoff'),
      link: '/graphical-takeoff',
      icon: 'icon-takeoff.svg',
      items: [],
    };
  }

  estimateTakeoff(): Menu {
    return {
      id: 'menuEstimateTakeoff',
      text: this.translocoService.translate('leftNavigation.takeoff'),
      link: '/estimate-takeoff/audit-trail',
      icon: 'icon-takeoff.svg',
      items: [],
      dataProductAttribute: 'takeoffTab',
    };
  }

  summary(): Menu {
    return {
      id: 'menuSummary',
      text: this.translocoService.translate('leftNavigation.summary'),
      link: '/summary',
      icon: 'icon-summary.svg',
      items: [],
    };
  }

  assemblies(): Menu {
    return {
      id: 'menuAssemblies',
      text: this.translocoService.translate('leftNavigation.assemblyLibrary'),
      link: '/assemblies',
      icon: 'icon-submenu.svg',
      items: [],
    };
  }

  itemLibrary(): Menu {
    return {
      id: 'menuItemLibrary',
      text: this.translocoService.translate('leftNavigation.itemLibrary'),
      link: '/mycontent/item-library',
      icon: 'icon-submenu.svg',
      items: [],
    };
  }

  favorites(): Menu {
    return {
      id: 'menuFavorites',
      text: this.translocoService.translate('leftNavigation.favoriteLists'),
      link: '/mycontent/favorites',
      icon: 'icon-submenu.svg',
      items: [],
    };
  }

  myContent(): Menu {
    return {
      id: 'menuMycontent',
      text: this.translocoService.translate('leftNavigation.myContent'),
      link: '/mycontent',
      icon: 'icon-mycontent.svg',
      items: [this.itemLibrary(), this.favorites(), this.assemblies()],
      dataProductAttribute: 'myContentTab',
    };
  }

  myDistributors(): Menu {
    return {
      id: 'menuMyDistributors',
      text: this.translocoService.translate('leftNavigation.myDistributors'),
      link: '/mydistributors',
      icon: 'icon-my-distributors.svg',
      items: [],
    };
  }

  sites(): Menu {
    return {
      id: 'menuSites',
      text: this.translocoService.translate('leftNavigation.sites'),
      link: '/sites',
      icon: 'icon-sites.svg',
      items: [],
    };
  }

  contacts(): Menu {
    return {
      id: 'menuContacts',
      text: this.translocoService.translate('leftNavigation.contacts'),
      link: '/contacts',
      icon: 'icon-contacts.svg',
      items: [],
    };
  }

  labor(): Menu {
    return {
      id: 'menuLabor',
      text: this.translocoService.translate('leftNavigation.labor'),
      link: '/estimate-closeout/labor',
      icon: 'icon-submenu.svg',
      items: [],
    };
  }

  prelims(): Menu {
    return {
      id: 'menuGeneralExpenses',
      text: this.translocoService.translate('leftNavigation.generalExpenses'),
      link: '/estimate-closeout/general-expenses',
      icon: 'icon-submenu.svg',
      items: [],
    };
  }

  rentalEquipment(): Menu {
    return {
      id: 'menuRentalEquipment',
      text: this.translocoService.translate('leftNavigation.rentalEquipment'),
      link: '/estimate-closeout/rental-equipment',
      icon: 'icon-submenu.svg',
      items: [],
    };
  }

  subContractors(): Menu {
    return {
      id: 'menuSubContractors',
      text: this.translocoService.translate('leftNavigation.subContractors'),
      link: '/estimate-closeout/sub-contractors',
      icon: 'icon-submenu.svg',
      items: [],
    };
  }

  finalPricing(): Menu {
    return {
      id: 'menuFinalPricing',
      text: this.translocoService.translate('leftNavigation.finalPricing'),
      link: '/estimate-closeout/final-pricing',
      icon: 'icon-submenu.svg',
      items: [],
    };
  }

  closeout(): Menu {
    return {
      id: 'menuCloseout',
      text: this.translocoService.translate('leftNavigation.closeout'),
      link: '/estimate-closeout',
      icon: 'icon-closeout.svg',
      items: [this.labor(), this.rentalEquipment(), this.prelims(), this.subContractors(), this.finalPricing()],
      dataProductAttribute: 'closeoutTab',
    };
  }

  oldCloseout(): Menu {
    return {
      id: 'menuCloseout',
      text: this.translocoService.translate('leftNavigation.closeout'),
      link: '/closeout',
      icon: 'icon-closeout.svg',
      items: [],
    };
  }

  attachments(): Menu {
    return {
      id: 'menuDocumentManager',
      text: this.translocoService.translate('leftNavigation.attachments'),
      link: '/attachments',
      icon: 'icon-document-manager.svg',
      items: [],
    };
  }

  projects(): Menu {
    return {
      id: 'menuProjects',
      text: this.translocoService.translate('leftNavigation.projects'),
      link: '/projects',
      icon: 'icon-project.svg',
      items: [],
    };
  }

  separator(): Menu {
    return <any>{
      isSeparator: true,
    };
  }
}
