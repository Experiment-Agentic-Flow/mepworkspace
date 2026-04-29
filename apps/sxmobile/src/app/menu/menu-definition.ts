import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

import { Menu } from '@hcworkspace/shared/application/navigation/model';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private readonly translocoService: TranslocoService) {}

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
}
