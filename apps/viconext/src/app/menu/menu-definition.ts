import { Injectable } from '@angular/core';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({ providedIn: 'root' })
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}

  takeoff(): Menu {
    return {
      id: 'menuTakeoff',
      text: this.translocoService.translate('leftNavigation.takeoff'),
      link: '/graphical-takeoff',
      icon: 'icon-takeoff.svg',
      items: [],
    };
  }
}
