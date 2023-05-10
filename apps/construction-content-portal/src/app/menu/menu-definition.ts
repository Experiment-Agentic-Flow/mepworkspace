import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

import { Menu } from '@hcworkspace/shared/application/navigation/model';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  jobManagement(): Menu {
    return {
      id: 'menuJobManagement',
      text: this.translocoService.translate('leftNavigation.jobManagement'),
      link: '/jobManagement',
      icon: 'Vector.svg',
      items: [],
    };
  }

  contentTools(): Menu {
    return {
      id: 'menuContentTools',
      text: this.translocoService.translate('leftNavigation.contentTools'),
      link: '',
      icon: 'settings.svg',
      items: [
        // CONHI-30830 - Disable for now

        // {
        //   id: 'menuSchemaManagement',
        //   text: this.translocoService.translate('leftNavigation.schemaManagement'),
        //   link: '/contentTools/schemaManagement',
        //   icon: '',
        //   items: [],
        // },
        {
          id: 'menuContentLifecycle',
          text: this.translocoService.translate('leftNavigation.contentLifecycle'),
          link: '/contentTools/contentLifeCycleTool',
          icon: '',
          items: [],
        },
        {
          id: 'menuManufacturerEditing',
          text: this.translocoService.translate('leftNavigation.manufacturer'),
          link: '/contentTools/manufacturerEditingTool',
          icon: '',
          items: [],
        },
        {
          id: 'menuPropertyHeader',
          text: this.translocoService.translate('leftNavigation.propertyHeader'),
          link: '/contentTools/propertyHeaderEditingTool',
          icon: '',
          items: [],
        },
        {
          id: 'menuPropertyValueEditing',
          text: this.translocoService.translate('leftNavigation.propertyValue'),
          link: '/contentTools/propertyValueEditingTool',
          icon: '',
          items: [],
        },
        {
          id: 'menuSearchEditComponent',
          text: this.translocoService.translate('leftNavigation.editComponent'),
          link: '',
          icon: '',
          items: [],
        },
        {
          id: 'menuSearchEditClassificationComponent',
          text: this.translocoService.translate('leftNavigation.editClassification'),
          link: '',
          icon: '',
          items: [],
        }
      ],
    };
  }

  contentEnhancementRequest(): Menu {
    return {
      id: 'menuContentEnhancementRequests',
      text: this.translocoService.translate('leftNavigation.contentEnhancementRequests'),
      link: '',
      icon: 'requests.svg',
      items: [
        {
          id: 'menuChangeSummary',
          text: this.translocoService.translate('leftNavigation.changeSummary'),
          link: '',
          icon: '',
          items: [],
        },
        {
          id: 'menuContentLifecycleRequest',
          text: this.translocoService.translate('leftNavigation.contentLifecycle'),
          link: '/contentEnhancementRequests/contentLifeCycleRequest',
          icon: '',
          items: [],
        },
        {
          id: 'menuManufacturerRequest',
          text: this.translocoService.translate('leftNavigation.manufacturer'),
          link: '',
          icon: '',
          items: [],
        },
        {
          id: 'menuPropertyHeaderRequest',
          text: this.translocoService.translate('leftNavigation.propertyHeader'),
          link: '/contentEnhancementRequests/contentLifeCycleRequest',
          icon: '',
          items: [],
        },
        {
          id: 'menuPropertyValueRequest',
          text: this.translocoService.translate('leftNavigation.propertyValue'),
          link: '/contentEnhancementRequests/contentLifeCycleRequest',
          icon: '',
          items: [],
        },
        {
          id: 'menuEditComponentRequest',
          text: this.translocoService.translate('leftNavigation.editComponent'),
          link: '/contentEnhancementRequests/contentLifeCycleRequest',
          icon: '',
          items: [],
        },
        {
          id: 'menuEditClassificationRequest',
          text: this.translocoService.translate('leftNavigation.editClassification'),
          link: '/contentEnhancementRequests/contentLifeCycleRequest',
          icon: '',
          items: [],
        },
      ]
    }
  }

}
