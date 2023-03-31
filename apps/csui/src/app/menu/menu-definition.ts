import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

import { Menu } from '@hcworkspace/shared/application/navigation/model';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  companyHVAC(): Menu {
    return {
      id: 'menuCompanyHVAC',
      text: this.translocoService.translate('leftNavigation.companyHVAC'),
      link: '',
      icon: 'icon-company-hvac.svg',
      items: [
        {
          id: 'menuMaterials',
          text: this.translocoService.translate('leftNavigation.materials'),
          link: '/materials',
          icon: 'icon-submenu.svg',
          items: [],
        },
        // Enable when standards are added
        // {
        //   id: 'menuStandards',
        //   text: this.translocoService.translate('leftNavigation.standards'),
        //   link: '/standards',
        //   icon: 'icon-submenu.svg',
        //   items: [],
        // },
      ],
    };
  }

  // Enable when projects are added
  // projects(): Menu {
  //   return {
  //     id: 'menuProjects',
  //     text: this.translocoService.translate('leftNavigation.projects'),
  //     link: '/projects',
  //     icon: 'icon-project.svg',
  //     items: [],
  //   };
  // }
}
