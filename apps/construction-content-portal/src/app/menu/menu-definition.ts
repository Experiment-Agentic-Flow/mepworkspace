import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

import { Menu } from '@hcworkspace/shared/application/navigation/model';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  content(): Menu {
    return {
      id: 'menuContent',
      text: this.translocoService.translate('leftNavigation.content'),
      link: '/content',
      icon: 'icon-home.svg',
      items: [],
    };
  }
}
