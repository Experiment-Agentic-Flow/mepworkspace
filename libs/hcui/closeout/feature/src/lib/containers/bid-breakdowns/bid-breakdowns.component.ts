import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { BidBreakdownItem } from '@hcworkspace/hcui/closeout/model';
import { Observable } from 'rxjs';
import { BidBreakdownGridComponent } from '../../components/bid-breakdowns/bid-breakdowns-grid/bid-breakdown-grid.component';

@Component({
  selector: 'hcui-bid-breakdowns',
  templateUrl: './bid-breakdowns.component.html',
  styleUrls: ['./bid-breakdowns.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownGridComponent],
})
export class BidBreakdownsComponent implements OnInit {
  private readonly closeoutFacade = inject(CloseoutFacade);

  bidBreakdownData$: Observable<BidBreakdownItem[]> = this.closeoutFacade.bidBreakdowns$;

  ngOnInit(): void {
    this.closeoutFacade.loadBidBreakdowns();
  }
}
