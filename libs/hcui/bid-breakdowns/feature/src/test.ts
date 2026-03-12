import { BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('./lib/components/bid-breakdown-definitions-grid/bid-breakdown-definitions-grid.component', () => {
  const { Component, Input } = require('@angular/core');
  @Component({
    selector: 'mep-bid-breakdown-definitions-grid',
    template: '',
    standalone: true,
  })
  class MockBidBreakdownDefinitionsGridComponent {
    @Input() data: BidBreakdownDefinition[];
  }
  return {
    BidBreakdownDefinitionsGridComponent: MockBidBreakdownDefinitionsGridComponent,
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
