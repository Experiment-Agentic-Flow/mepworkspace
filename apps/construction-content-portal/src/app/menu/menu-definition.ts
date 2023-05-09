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
      icon: 'Group.svg',
      items: [
        {
          id: 'menuSchemaManagement',
          text: this.translocoService.translate('leftNavigation.schemaManagement'),
          link: '/contentTools/schemaManagement',
          icon: '',
          items: [],
        },
        {
          id: 'menuContentLifecycle',
          text: this.translocoService.translate('leftNavigation.contentLifecycle'),
          link: '/contentTools/contentLifeCycleTool',
          icon: '',
          items: [],
        },
        {
          id: 'menuManufacturerEditing',
          text: this.translocoService.translate('leftNavigation.manufacturerEditing'),
          link: '/contentTools/manufacturerEditingTool',
          icon: '',
          items: [],
        },
        {
          id: 'menuPropertyValueEditing',
          text: this.translocoService.translate('leftNavigation.propertyValueEditing'),
          link: '/contentTools/propertyValueEditingTool',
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
          id: 'menuSearchEditComponent',
          text: this.translocoService.translate('leftNavigation.searchEditComponent'),
          link: '',
          icon: '',
          items: [],
        },
        {
          id: 'menuSearchEditClassificationComponent',
          text: this.translocoService.translate('leftNavigation.searchEditClassificationComponent'),
          link: '',
          icon: '',
          items: [],
        },
        {
          id: 'menuContentEnhancementDashboard',
          text: this.translocoService.translate('leftNavigation.contentEnhancementDashboard'),
          link: '',
          icon: '',
          items: [],
        },
      ],
    };
  }

}
