import { TestBed } from '@angular/core/testing';
import { DistributorPriceCellTemplateComponent } from '../../../templates/distributor-price-cell-template.component';
import { PricingResultsGridDistributorColumnDefinition } from './pricing-results-grid-distributor-column-definition';
import { DistributorStockCellTemplateComponent } from '../../../templates/distributor-stock-cell-template.component';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

const stateServiceStub = MockService(StateService, {
  isCurrencySymbolVisible$: of(false),
});

describe('PricingResultsGridDistributorColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        PricingResultsGridDistributorColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  const distributor = { distributorId: '1', name: 'distributor1' } as any;

  describe('Distributor', () => {
    it('should return a column with distributor name as header', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'$';
      };

      const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
      const distributorColumn = columnDefenition.distributor(distributor);
      expect(distributorColumn.caption).toEqual('distributor1 ($)');
    });

    it('should return a column with distributor id as dataField', () => {
      const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
      const distributorColumn = columnDefenition.distributor(distributor);
      expect(distributorColumn.dataField).toEqual('1');
    });

    it('should add distributorColumn class when created', () => {
      const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
      const distributorColumn = columnDefenition.distributor(distributor);
      expect(distributorColumn.cssClass).toContain('distributorColumn');
    });

    it('should configure with distributor price template', () => {
      const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
      const distributorColumn = columnDefenition.distributor(distributor);
      expect(distributorColumn.customCellTemplate).toEqual({
        templateName: 'distributorPriceTemplate',
        component: DistributorPriceCellTemplateComponent,
      });
    });
  });

  describe('Distributor Stock', () => {
    it('should return a column with distributor stock name as header', () => {
      const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
      const distributorColumn = columnDefenition.distributorStock(distributor);
      expect(distributorColumn.caption).toEqual('distributor1 Stock');
    });

    it('should return a column with distributor id as dataField', () => {
      const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
      const distributorColumn = columnDefenition.distributorStock(distributor);
      expect(distributorColumn.dataField).toEqual('1 stock');
    });

    it('should add distributorColumn class when created', () => {
      const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
      const distributorColumn = columnDefenition.distributorStock(distributor);
      expect(distributorColumn.cssClass).toContain('distributorColumn');
    });

    it('should configure with distributor stock template', () => {
      const columnDefenition = TestBed.inject(PricingResultsGridDistributorColumnDefinition);
      const distributorColumn = columnDefenition.distributorStock(distributor);
      expect(distributorColumn.customCellTemplate).toEqual({
        templateName: 'distributorStockTemplate',
        component: DistributorStockCellTemplateComponent,
      });
    });
  });
});
