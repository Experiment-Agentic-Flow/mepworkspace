import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-search-results-total-count',
  templateUrl: './search-results-total-count.component.html',
  styleUrls: ['./search-results-total-count.component.scss'],
  standalone: false,
})
export class SearchResultsTotalCountComponent {
  @Input() resultsTotalCount: number = 0;
}
