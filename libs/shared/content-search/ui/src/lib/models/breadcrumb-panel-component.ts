import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { EventEmitter } from '@angular/core';

export interface IBreadcrumbPanelComponent {
  breadcrumbList: Breadcrumb[];
  itemSelected: EventEmitter<number>;
}
