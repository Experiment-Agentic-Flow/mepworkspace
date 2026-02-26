import { BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('./lib/components/bid-breakdowns-grid/bid-breakdown-grid.component', () => {
  const { Component, Input } = require('@angular/core');
  @Component({
    selector: 'mep-bid-breakdown-grid',
    template: '',
    standalone: true,
  })
  class MockBidBreakdownGridComponent {
    @Input() data: BidBreakdownDefinition[];
  }
  return {
    BidBreakdownGridComponent: MockBidBreakdownGridComponent,
  };
});

jest.mock('./lib/components/bid-breakdown-view-grid/bid-breakdown-view-grid.component', () => {
  const { Component, Input } = require('@angular/core');
  @Component({
    selector: 'mep-bid-breakdown-view-grid',
    template: '',
    standalone: true,
  })
  class MockBidBreakdownViewGridComponent {
    @Input() data: BidBreakdownView[];
  }
  return {
    BidBreakdownViewGridComponent: MockBidBreakdownViewGridComponent,
  };
});
