import { TestBed } from '@angular/core/testing';
import { DistributorPriceCellTemplateComponent } from '../../../templates/distributor-price-cell-template.component';
import { PricingResultsGridDistributorColumnDefinition } from './pricing-results-grid-distributor-column-definition';

describe('PricingResultsGridDistributorColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PricingResultsGridDistributorColumnDefinition],
    });
  });

  it('should return a column with distributor name as header', () => {
    const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
    const distributorColumn = columnDefenition.distributor({ distributorId: '1', name: 'distributor1' } as any);
    expect(distributorColumn.caption).toEqual('distributor1');
  });

  it('should return a column with distributor id as dataField', () => {
    const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
    const distributorColumn = columnDefenition.distributor({ distributorId: '1', name: 'distributor1' } as any);
    expect(distributorColumn.dataField).toEqual('1');
  });

  it('should add distributorColumn class when created', () => {
    const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
    const distributorColumn = columnDefenition.distributor({ distributorId: '1', name: 'distributor1' } as any);
    expect(distributorColumn.cssClass).toContain('distributorColumn');
  });

  it('should configure with distributor price template', () => {
    const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
    const distributorColumn = columnDefenition.distributor({ distributorId: '1', name: 'distributor1' } as any);
    expect(distributorColumn.customCellTemplate).toEqual({
      templateName: 'distributorPriceTemplate',
      component: DistributorPriceCellTemplateComponent,
    });
  });
});
