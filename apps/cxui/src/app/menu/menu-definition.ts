import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

import { Menu } from '@hcworkspace/shared/navigation/model';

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
  
  myDistributors(): Menu {
    return {
      id: 'menuMyDistributors',
      text: this.translocoService.translate('leftNavigation.myDistributors'),
      link: '/mydistributors',
      icon: 'truck_icon.svg',
      items: [],
    };
  }
}
