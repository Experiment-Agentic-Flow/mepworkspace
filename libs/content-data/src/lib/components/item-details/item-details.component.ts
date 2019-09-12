import { Component, OnInit, Input } from '@angular/core';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.scss']
})
export class ItemDetailsComponent implements OnInit {
  @Input() displayDetailsSpinner$: Observable<boolean>;
  @Input() noDataDetailsText$: Observable<string>;

  ngOnInit() {
    this.noDataDetailsText$ = of('Please select an item to show more details');
  }
}
