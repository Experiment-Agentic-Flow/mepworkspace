import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-search-results-master-detail-factory',
  templateUrl: './search-results-master-detail-factory.component.html',
  styleUrls: ['./search-results-master-detail-factory.component.scss'],
  standalone: false
})
export class SearchResultsMasterDetailFactoryComponent {
  @Input() rowData;
}
