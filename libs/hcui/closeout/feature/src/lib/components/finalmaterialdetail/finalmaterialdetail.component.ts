import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-finalmaterialdetail',
  templateUrl: './finalmaterialdetail.component.html',
  styleUrls: ['./finalmaterialdetail.component.scss', '../finalmaster/finalmaster.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinalmaterialdetailComponent implements OnInit {
  @Input() currencySymbol$: Observable<string>;

  materialPricing = this.closeoutFacade.materialPricing$;
  showQuotedItems: false; //will be false until business decides to turn up quoted items at
  //which time flag can be deprecated
  constructor(
    private closeoutFacade: CloseoutFacade,
    private router: Router
  ) {}

  ngOnInit() {}

  onViewQuotedItems() {}

  onViewPricedItems() {
    this.router.navigate(['/summary']);
  }
}
