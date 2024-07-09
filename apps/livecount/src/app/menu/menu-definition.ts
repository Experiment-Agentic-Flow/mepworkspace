import { Injectable } from '@angular/core';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  jobs(): Menu {
    return {
      id: 'menuJobs',
      text: this.translocoService.translate('leftNavigation.jobs'),
      link: '/jobs',
      icon: 'icon-estimates.svg',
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
    };
  }
  models(): Menu {
    return {
      id: 'menuModels',
      text: this.translocoService.translate('leftNavigation.models'),
      link: '/models',
      icon: 'icon-models.svg',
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

  quantityTakeoff(): Menu {
    return {
      id: 'menuQuantityTakeoff',
      text: this.translocoService.translate('leftNavigation.quantityTakeoff'),
      link: '/quantity-takeoff',
      icon: 'icon-takeoff.svg',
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

  projects(): Menu {
    return {
      id: 'menuProjects',
      text: this.translocoService.translate('leftNavigation.projects'),
      link: '/projects',
      icon: 'icon-project.svg',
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

  allJobs(): Menu {
    return {
      id: 'menuAllJobs',
      text: this.translocoService.translate('leftNavigation.allJobs'),
      link: '/all-jobs',
      icon: 'icon-all-estimates.svg',
      items: [],
    };
  }

  separator(): Menu {
    return <any>{
      isSeparator: true,
    };
  }
}
