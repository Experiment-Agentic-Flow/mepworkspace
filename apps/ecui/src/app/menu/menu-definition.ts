import { Injectable } from '@angular/core';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({ providedIn: 'root' })
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  costLibrary(): Menu {
    return {
      id: 'menuCostLibrary',
      text: this.translocoService.translate('libraries.costLibraries.title'),
      link: '/libraries',
      icon: 'icon-cost-library.svg',
      items: [],
      dataProductId: 'menuCostLibrary',
    };
  }

  estimates(): Menu {
    return {
      id: 'menuEstimates',
      text: this.translocoService.translate('estimates.title'),
      link: '/estimates',
      icon: 'icon-folder-project.svg',
      items: [],
      dataProductId: 'menuEstimates',
    };
  }

  projects(): Menu {
    return {
      id: 'menuProjects',
      text: this.translocoService.translate('projects.title'),
      link: '/projects',
      icon: 'icon-folders.svg',
      items: [],
      dataProductId: 'menuProjects',
    };
  }

  settings(): Menu {
    return {
      id: 'menuSettings',
      text: this.translocoService.translate('settings'),
      link: '/settings',
      icon: 'icon-settings.svg',
      items: [],
      dataProductId: 'menuSettings',
    };
  }

  drawings(): Menu {
    return {
      id: 'menuDrawings',
      text: this.translocoService.translate('drawings.title'),
      link: '/drawings',
      icon: 'icon-drawings.svg',
      items: [],
      dataProductId: 'menuDrawings',
    };
  }

  takeoff(): Menu {
    return {
      id: 'menuTakeoff',
      text: this.translocoService.translate('takeoff.title'),
      link: '/graphical-takeoff',
      icon: 'icon-takeoff.svg',
      items: [],
      dataProductId: 'menuTakeoff',
    };
  }
}
