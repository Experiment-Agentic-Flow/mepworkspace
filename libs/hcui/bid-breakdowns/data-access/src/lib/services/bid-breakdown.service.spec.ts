import { TestBed } from '@angular/core/testing';
import { BidBreakdown, BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BidBreakdownService } from './bid-breakdown.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('BidBreakdownService', () => {
  let service: BidBreakdownService;
  let estimatesApi: EstimatesApi;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimateId = signal('estimate1');

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        BidBreakdownService,
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: CLOSEOUT_CONFIG_BASE_URI, useFactory: () => 'http://service/closeout' },
      ],
    });

    service = TestBed.inject(BidBreakdownService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getBidBreakdownDefinitions()', () => {
    it('should return an observable of bid breakdown items', () => {
      let result: BidBreakdownDefinition[] | undefined;
      const items: BidBreakdownDefinition[] = [
        {
          id: 'bd-1',
          estimateId: 'estimate1',
          name: 'Breakdown 1',
          groupedBy: ['Phase'],
          roundTotal: 0,
          autoAllocationMethod: 'None',
        },
        {
          id: 'bd-2',
          estimateId: 'estimate1',
          name: 'Breakdown 2',
          groupedBy: ['System'],
          roundTotal: 100,
          autoAllocationMethod: 'Labour',
        },
        {
          id: 'bd-3',
          estimateId: 'estimate1',
          name: 'Breakdown 3',
          groupedBy: ['Material'],
          roundTotal: 250,
          autoAllocationMethod: 'Material',
        },
      ];

      service.getBidBreakdownDefinitions().subscribe((data: BidBreakdownDefinition[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdowndefinition/estimate1`,
        method: 'GET',
      });
      req.flush(items);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(3);
      expect(result).toEqual(items);
    });
  });

  describe('getBidBreakdowns()', () => {
    it('should return an observable of bid breakdown views for a given definition id', () => {
      let result: BidBreakdownView[] | undefined;
      const views: BidBreakdownView[] = [
        {
          description: 'Phase A',
          total: 1000,
          totalPerQty: 100,
          quantity: 10,
          totalMaterialAndLabor: 800,
          material: 400,
          totalLaborHrs: 50,
          totalLabor: 400,
          labor: 300,
          laborHrs: 30,
          laborFact: 80,
          laborFactHrs: 10,
          indLabor: 20,
          indLaborHrs: 10,
          equipment: 50,
          genExp: 30,
          subcontractors: 20,
          quotes: 10,
          adjustments: 5,
          overhead: 40,
          markup: 45,
          materialPerQty: 40,
          totalLaborPerQty: 40,
          totalMaterialAndLaborPerQty: 80,
          equipmentPerQty: 5,
          genExpPerQty: 3,
          subcontractorsPerQty: 2,
          quotesPerQty: 1,
          overheadPerQty: 4,
          markupPerQty: 4.5,
          adjustmentsPerQty: 0.5,
        },
      ];

      service.getBidBreakdowns('def-1').subscribe((data: BidBreakdown[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdowns?estimateId=estimate1&bidBreakdownDefinitionId=def-1`,
        method: 'GET',
      });
      req.flush(views as BidBreakdown[]);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(1);
      expect(result).toEqual(views);
    });

    it('should return an empty array when no bid breakdowns exist', () => {
      let result: BidBreakdown[] | undefined;

      service.getBidBreakdowns('def-empty').subscribe((data: BidBreakdown[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdowns?estimateId=estimate1&bidBreakdownDefinitionId=def-empty`,
        method: 'GET',
      });
      req.flush([] as BidBreakdown[]);

      expect(result).toBeDefined();
      expect(result).toHaveLength(0);
    });

    it('should return an observable of bid breakdown views and set description "No system" when this is not defined for a given definition id', () => {
      let result: BidBreakdown[] | undefined;

      service.getBidBreakdowns('def-id').subscribe((data: BidBreakdown[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdowns?estimateId=estimate1&bidBreakdownDefinitionId=def-id`,
        method: 'GET',
      });
      req.flush([
        {
          description: null,
          total: 500,
          totalPerQty: 50,
        },
      ]);

      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(result).toEqual([
        {
          description: 'bidBreakdownFeature.bidBreakdownGrid.noSystem',
          total: 500,
          totalPerQty: 50,
        },
      ] as BidBreakdown[]);
    });
  });
});
