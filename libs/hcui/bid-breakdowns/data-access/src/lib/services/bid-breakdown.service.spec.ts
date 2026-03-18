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
      const bidBreakdown: BidBreakdown[] = [
        {
          id: 'bb-1',
          description: 'Phase A',
        },
      ];
      const expectedBidBreakdownView: BidBreakdownView = {
        description: 'Phase A',
        total: 0,
        totalPerQty: 0,
        quantity: 0,
        totalMaterialAndLabor: 0,
        material: 0,
        totalLaborHrs: 0,
        totalLabor: 0,
        labor: 0,
        laborHrs: 0,
        laborFact: 0,
        laborFactHrs: 0,
        indLabor: 0,
        indLaborHrs: 0,
        equipment: 0,
        genExp: 0,
        subcontractors: 0,
        quotes: 0,
        adjustments: 0,
        overhead: 0,
        markup: 0,
        materialPerQty: 0,
        totalLaborPerQty: 0,
        totalMaterialAndLaborPerQty: 0,
        equipmentPerQty: 0,
        genExpPerQty: 0,
        subcontractorsPerQty: 0,
        quotesPerQty: 0,
        overheadPerQty: 0,
        markupPerQty: 0,
        adjustmentsPerQty: 0,
      };

      service.getBidBreakdowns('def-1').subscribe((data: BidBreakdownView[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdown?estimateId=estimate1&bidBreakdownDefinitionId=def-1`,
        method: 'GET',
      });
      req.flush(bidBreakdown);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(1);
      expect(result).toEqual([expectedBidBreakdownView] as BidBreakdownView[]);
    });

    it('should return an empty array when no bid breakdowns exist', () => {
      let result: BidBreakdownView[] | undefined;

      service.getBidBreakdowns('def-empty').subscribe((data: BidBreakdownView[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdown?estimateId=estimate1&bidBreakdownDefinitionId=def-empty`,
        method: 'GET',
      });
      req.flush([] as BidBreakdown[]);

      expect(result).toBeDefined();
      expect(result).toHaveLength(0);
    });

    it('should return an observable of bid breakdown views and set description "No system" when this is not defined for a given definition id', () => {
      let result: BidBreakdownView[] | undefined;

      service.getBidBreakdowns('def-id').subscribe((data: BidBreakdownView[]) => {
        result = data;
      });

      const req = httpMock.expectOne({
        url: `http://service/closeout/bidbreakdown?estimateId=estimate1&bidBreakdownDefinitionId=def-id`,
        method: 'GET',
      });
      req.flush([
        {
          id: 'bb-1',
          description: null,
        } as BidBreakdown,
      ]);

      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(result).toEqual([
        {
          description: 'bidBreakdownFeature.bidBreakdownGrid.noSystem',
          total: 0,
          totalPerQty: 0,
          quantity: 0,
          totalMaterialAndLabor: 0,
          material: 0,
          totalLaborHrs: 0,
          totalLabor: 0,
          labor: 0,
          laborHrs: 0,
          laborFact: 0,
          laborFactHrs: 0,
          indLabor: 0,
          indLaborHrs: 0,
          equipment: 0,
          genExp: 0,
          subcontractors: 0,
          quotes: 0,
          adjustments: 0,
          overhead: 0,
          markup: 0,
          materialPerQty: 0,
          totalLaborPerQty: 0,
          totalMaterialAndLaborPerQty: 0,
          equipmentPerQty: 0,
          genExpPerQty: 0,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 0,
          markupPerQty: 0,
          adjustmentsPerQty: 0,
        },
      ] as BidBreakdownView[]);
    });
  });
});
