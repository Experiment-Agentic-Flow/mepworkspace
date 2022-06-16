import { Component, Input, EventEmitter, Output } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import { IBreadcrumbPanelComponent } from '../../interfaces/breadcrumb-panel-component';

@Component({
  selector: 'mep-content-search-breadcrumb',
  templateUrl: './search-breadcrumb.component.html',
  styleUrls: ['./search-breadcrumb.component.scss']
})
export class SearchBreadcrumbComponent implements IBreadcrumbPanelComponent {
  @Input() breadcrumbList: Breadcrumb[] = [];
  @Output() itemSelected = new EventEmitter<number>();

  constructor() { }

  onItemSelected(e) {
    this.itemSelected.emit(e);
  }
}
