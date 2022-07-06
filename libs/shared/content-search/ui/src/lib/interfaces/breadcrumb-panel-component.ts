import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import { EventEmitter } from '@angular/core';

export interface IBreadcrumbPanelComponent {
  breadcrumbList: Breadcrumb[];
  itemSelected: EventEmitter<number>;
}
