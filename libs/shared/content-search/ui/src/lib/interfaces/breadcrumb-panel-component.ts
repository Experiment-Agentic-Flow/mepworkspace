import { Breadcrumb } from '@hcworkspace/shared/ui';
import { EventEmitter } from '@angular/core';

export interface IBreadcrumbPanelComponent {
  breadcrumbList: Breadcrumb[];
  itemSelected: EventEmitter<number>;
}
