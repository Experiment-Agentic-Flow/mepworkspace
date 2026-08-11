import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-search-results-total-count',
  templateUrl: './search-results-total-count.component.html',
  styleUrls: ['./search-results-total-count.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchResultsTotalCountComponent {
  @Input() resultsTotalCount: number = 0;
}
