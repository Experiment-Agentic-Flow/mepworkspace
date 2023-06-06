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
          link: '/contentTools/searchEditComponent',
          icon: '',
          items: [],
        },
        {
          id: 'menuSearchEditClassification',
          text: this.translocoService.translate('leftNavigation.editClassification'),
          link: '/contentTools/editClassification',
          icon: '',
          items: [],
        }
      ],
    };
  }

  contentEnhancementRequest(): Menu {
    return {
      id: 'menuContentEnhancementRequests',
      text: this.translocoService.translate('leftNavigation.enhancementRequests'),
      link: '',
      icon: 'requests.svg',
      items: [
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
          link: '/contentEnhancementRequests/manufacturerRequest',
          icon: '',
          items: [],
        },
        {
          id: 'menuPropertyHeaderRequest',
          text: this.translocoService.translate('leftNavigation.propertyHeader'),
          link: '/contentEnhancementRequests/propertyHeaderRequest',
          icon: '',
          items: [],
        },
        {
          id: 'menuPropertyValueRequest',
          text: this.translocoService.translate('leftNavigation.propertyValue'),
          link: '/contentEnhancementRequests/propertyValueRequest',
          icon: '',
          items: [],
        },
        {
          id: 'menuEditComponentRequest',
          text: this.translocoService.translate('leftNavigation.editComponent'),
          link: '/contentEnhancementRequests/componentRequest',
          icon: '',
          items: [],
        },
        {
          id: 'menuEditClassificationRequest',
          text: this.translocoService.translate('leftNavigation.editClassification'),
          link: '/contentEnhancementRequests/classificationRequest',
          icon: '',
          items: [],
        },
      ]
    }
  }

}
