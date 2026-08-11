import { Component, Input, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { IBreadcrumbPanelComponent } from '../../models/breadcrumb-panel-component';

@Component({
  selector: 'mep-content-search-breadcrumb',
  templateUrl: './search-breadcrumb.component.html',
  styleUrls: ['./search-breadcrumb.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchBreadcrumbComponent implements IBreadcrumbPanelComponent {
  @Input() breadcrumbList: Breadcrumb[] = [];
  @Output() itemSelected = new EventEmitter<number>();

  constructor() {}

  onItemSelected(e) {
    this.itemSelected.emit(e);
  }
}
