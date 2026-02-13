import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, Signal } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdown/data-access';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdown/model';
import { provideTranslocoScope, TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { BidBreakdownGridComponent } from '../../components/bid-breakdowns/bid-breakdowns-grid/bid-breakdown-grid.component';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'hcui-bid-breakdowns',
  templateUrl: './bid-breakdowns.component.html',
  styleUrls: ['./bid-breakdowns.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownGridComponent, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    provideTranslocoScope(featureScopeFactory())
  ],
})
export class BidBreakdownsComponent implements OnInit {
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  bidBreakdownData: Signal<BidBreakdownItem[] | undefined> = this.bidBreakdownFacade.bidBreakdowns;

  ngOnInit(): void {
    this.bidBreakdownFacade.loadBidBreakdowns();
  }
}
