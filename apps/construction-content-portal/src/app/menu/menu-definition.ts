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

  schemaManagement(): Menu {
    return {
      id: 'menuSchemaManagement',
      text: this.translocoService.translate('leftNavigation.schemaManagement'),
      link: '/schemaManagement',
      icon: 'Group.svg',
      items: [],
    };
  }

}
