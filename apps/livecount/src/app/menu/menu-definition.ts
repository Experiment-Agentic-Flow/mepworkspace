import { Injectable } from '@angular/core';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  jobs(): Menu {
    return {
      id: 'menuJobs',
      dataProductId: 'leftNavigationJobs',
      text: this.translocoService.translate('leftNavigation.jobs'),
      link: '/jobs',
      icon: 'icon-estimates.svg',
      items: [],
    };
  }

  drawings(): Menu {
    return {
      id: 'menuDrawings',
      dataProductId: 'leftNavigationDrawings',
      text: this.translocoService.translate('leftNavigation.drawings'),
      link: '/drawings',
      icon: 'icon-drawings.svg',
      items: [],
    };
  }
  models(): Menu {
    return {
      id: 'menuModels',
      dataProductId: 'leftNavigationModels',
      text: this.translocoService.translate('leftNavigation.models'),
      link: '/models',
      icon: 'icon-models.svg',
      items: [],
    };
  }
  graphicalTakeoff(): Menu {
    return {
      id: 'menuGraphicalTakeoff',
      dataProductId: 'leftNavigationGraphicalTakeoff',
      text: this.translocoService.translate('leftNavigation.takeoff'),
      link: '/graphical-takeoff',
      icon: 'icon-takeoff.svg',
      items: [],
    };
  }

  quantityTakeoff(): Menu {
    return {
      id: 'menuQuantityTakeoff',
      dataProductId: 'leftNavigationQuantityTakeoff',
      text: this.translocoService.translate('leftNavigation.quantityTakeoff'),
      link: '/quantity-takeoff',
      icon: 'icon-takeoff.svg',
      items: [],
    };
  }

  settings(): Menu {
    return {
      id: 'menuSettings',
      dataProductId: 'leftNavigationSettings',
      text: this.translocoService.translate('leftNavigation.settings'),
      link: '/settings',
      icon: 'icon-settings.svg',
      items: [],
    };
  }

  projects(): Menu {
    return {
      id: 'menuProjects',
      dataProductId: 'leftNavigationProjects',
      text: this.translocoService.translate('leftNavigation.projects'),
      link: '/projects',
      icon: 'icon-project.svg',
      items: [],
    };
  }

  attachments(): Menu {
    return {
      id: 'menuDocumentManager',
      dataProductId: 'leftNavigationDocumentManager',
      text: this.translocoService.translate('leftNavigation.attachments'),
      link: '/attachments',
      icon: 'icon-document-manager.svg',
      items: [],
    };
  }

  allJobs(): Menu {
    return {
      id: 'menuAllJobs',
      dataProductId: 'leftNavigationAllJobs',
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
