import { Component, Input, EventEmitter, Output } from '@angular/core';
import { IBreadcrumbPanelComponent } from '../../interfaces/breadcrumb-panel-component';
import { Breadcrumb } from '@hcworkspace/shared/ui';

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
