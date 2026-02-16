import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('./lib/components/bid-breakdowns/bid-breakdowns-grid/bid-breakdown-grid.component', () => {
  const { Component, Input } = require('@angular/core');
  @Component({
    selector: 'mep-bid-breakdown-grid',
    template: '',
    standalone: true,
  })
  class MockBidBreakdownGridComponent {
    @Input() data: BidBreakdownItem[];
  }
  return {
    BidBreakdownGridComponent: MockBidBreakdownGridComponent,
  };
});
