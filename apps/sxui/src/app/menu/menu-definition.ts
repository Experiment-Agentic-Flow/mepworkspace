import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

import { Menu } from '@hcworkspace/shared/application/navigation/model';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  projects(): Menu {
    return {
      id: 'menuProjects',
      text: this.translocoService.translate('leftNavigation.projects'),
      link: '/projects',
      icon: 'icon-project.svg',
      items: [],
    };
  }

  myQuotesAndOrders(): Menu {
    return {
      id: 'menuMyQuotesAndOrders',
      text: this.translocoService.translate('leftNavigation.myQuotesAndOrders'),
      link: 'orders/myquotesandorders',
      icon: 'icon-shopping-cart.svg',
      items: [],
    };
  }

  myBoms(): Menu {
    return {
      id: 'menuMyBoms',
      text: this.translocoService.translate('leftNavigation.myBoms'),
      link: 'myboms',
      icon: 'icon-shopping-cart.svg',
      items: [],
    };
  }

  search(): Menu {
    return {
      id: 'menuSearch',
      text: this.translocoService.translate('leftNavigation.search'),
      link: '/search',
      icon: 'icon-search.svg',
      items: [],
    };
  }

  myDistributors(): Menu {
    return {
      id: 'menuMyDistributors',
      text: this.translocoService.translate('leftNavigation.mySuppliers'),
      link: '/mydistributors',
      icon: 'truck_icon.svg',
      items: [],
    };
  }

  contractorManagement(): Menu {
    return {
      id: 'menuContractorManagement',
      text: this.translocoService.translate('leftNavigation.contractorManagement'),
      link: '/managecontractors',
      icon: 'icon-contractor.svg',
      items: [],
    };
  }

  jobAnalysis(): Menu {
    return {
      id: 'menujobAnalysis',
      text: this.translocoService.translate('leftNavigation.jobAnalysis'),
      link: '/jobAnalysis',
      icon: 'icon-job-analysis.svg',
      items: [],
    };
  }

  quotesAndOrders(): Menu {
    return {
      id: 'menuQuotesAndOrders',
      text: this.translocoService.translate('leftNavigation.quotesAndOrders'),
      link: '/quotesAndOrders',
      icon: 'icon-quotes-and-orders.svg',
      items: [],
    };
  }

  priceFileProcessing(): Menu {
    return {
      id: 'menuPriceFileProcessing',
      text: this.translocoService.translate('leftNavigation.priceFileProcessing'),
      link: '/priceFileProcessing',
      icon: 'icon-price-file-processing.svg',
      items: [],
    };
  }

  settings(): Menu {
    return {
      id: 'menuSettings',
      text: this.translocoService.translate('leftNavigation.settings'),
      link: '/settings',
      icon: 'icon-settings.svg',
      items: [],
    };
  }
}
