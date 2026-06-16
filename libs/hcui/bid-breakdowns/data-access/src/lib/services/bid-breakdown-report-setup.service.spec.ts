import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { BidBreakdownReportSetupService } from './bid-breakdown-report-setup.service';

describe('BidBreakdownReportSetupService', () => {
  let service: BidBreakdownReportSetupService;
  let reportsFacade: ReportsFacade;
  let estimatesApi: EstimatesApi;
  let mepAuthenticateApi: AuthenticateApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let translocoService: TranslocoService;
  let bidBreakdownFacade: BidBreakdownFacade;
  let hcuiWbsApi: HcuiWbsApi;

  let reportConfiguration$: BehaviorSubject<ReportConfiguration | null>;
  let selectedEstimateSignal: WritableSignal<Estimate | null>;
  let selectedBidBreakdownDefinitionSignal: WritableSignal<BidBreakdownDefinition | null>;
  let customerForestIdSignal: WritableSignal<string>;

  const mockReportConfig = {
    id: 'report-id',
    embedUrl: 'https://embed.url',
    embedToken: { token: 'embed-token', tokenId: 'token-id' },
  } as ReportConfiguration;

  const mockEstimate = {
    id: 'est-1',
    estimateid: 'user-est-1',
    name: 'Test Estimate',
    currency: 'USD',
  } as Estimate;

  const mockBidBreakdownDefinition: BidBreakdownDefinition = {
    id: 'def-1',
    name: 'Test Breakdown',
    estimateId: 'est-1',
    roundTotal: 0,
    autoAllocationMethod: 'None',
    groupedBy: [
      { fieldName: 'Phase', categoryId: 'wbs-cat-1', isWBSGrouping: true, order: 0 },
    ],
  };

  beforeEach(() => {
    reportConfiguration$ = new BehaviorSubject<ReportConfiguration | null>(null);
    selectedEstimateSignal = signal<Estimate | null>(null);
    selectedBidBreakdownDefinitionSignal = signal<BidBreakdownDefinition | null>(null);
    customerForestIdSignal = signal<string>('forest-123');

    reportsFacade = MockService(ReportsFacade, {
      reportConfiguration$: reportConfiguration$.asObservable(),
      getReportEmbedConfig: jest.fn(),
    });
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate: selectedEstimateSignal,
    });
    mepAuthenticateApi = MockService(AuthenticateApi, {
      accessToken: signal('access-token-value'),
    });
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      applicationSettings: signal({ tenant: 'tenant-123' } as any),
    });
    translocoService = MockService(TranslocoService, {
      getActiveLang: jest.fn().mockReturnValue('en'),
    });
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition: selectedBidBreakdownDefinitionSignal,
    });
    hcuiWbsApi = MockService(HcuiWbsApi, {
      customerForestId: customerForestIdSignal,
    });

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownReportSetupService,
        // ReportsFacade is injected by the base class (ReportEmbedSetupService)
        { provide: ReportsFacade, useValue: reportsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: AuthenticateApi, useValue: mepAuthenticateApi },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: TranslocoService, useValue: translocoService },
        { provide: BidBreakdownFacade, useValue: bidBreakdownFacade },
        { provide: HcuiWbsApi, useValue: hcuiWbsApi },
      ],
    });

    service = TestBed.inject(BidBreakdownReportSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initialize()', () => {
    it('should dispatch getReportEmbedConfig with the bid breakdown report endpoint', () => {
      service.initialize();

      expect(reportsFacade.getReportEmbedConfig).toHaveBeenCalledWith('/bidbreakdown/bidBreakdownEmbedConfig');
    });
  });

  describe('embedConfig$', () => {
    it('should emit configuration when reportConfiguration, estimate, and bid breakdown definition are all present', (done) => {
      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);

      service.embedConfig$.subscribe((config) => {
        expect(config.embedUrl).toEqual(mockReportConfig.embedUrl);
        expect(config.accessToken).toEqual(mockReportConfig.embedToken.token);
        expect(config.id).toEqual(mockReportConfig.id);
        done();
      });

      reportConfiguration$.next(mockReportConfig);
    });

    it('should include all required Power BI parameter values', (done) => {
      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);

      service.embedConfig$.subscribe((config) => {
        const names = config.parameterValues?.map((p) => p.name);
        expect(names).toContain('Language');
        expect(names).toContain('EstimateId');
        expect(names).toContain('AccessToken');
        expect(names).toContain('Currency');
        expect(names).toContain('UserEstimateId');
        expect(names).toContain('EstimateName');
        expect(names).toContain('CustomerId');
        expect(names).toContain('BidBreakdownDefinitionId');
        expect(names).toContain('WbsForestId');
        expect(names).toContain('WbsCategoryId');
        done();
      });

      reportConfiguration$.next(mockReportConfig);
    });

    it('should map estimate fields to correct parameter values', (done) => {
      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);

      service.embedConfig$.subscribe((config) => {
        const find = (name: string) => config.parameterValues?.find((p) => p.name === name)?.value;
        expect(find('EstimateId')).toEqual('est-1');
        expect(find('UserEstimateId')).toEqual('user-est-1');
        expect(find('EstimateName')).toEqual('Test Estimate');
        expect(find('AccessToken')).toEqual('access-token-value');
        expect(find('CustomerId')).toEqual('tenant-123');
        expect(find('Language')).toEqual('en');
        expect(find('BidBreakdownDefinitionId')).toEqual('def-1');
        done();
      });

      reportConfiguration$.next(mockReportConfig);
    });

    it('should set WbsForestId and WbsCategoryId from WBS grouping', (done) => {
      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);

      service.embedConfig$.subscribe((config) => {
        const find = (name: string) => config.parameterValues?.find((p) => p.name === name)?.value;
        expect(find('WbsForestId')).toEqual('forest-123');
        expect(find('WbsCategoryId')).toEqual('wbs-cat-1');
        done();
      });

      reportConfiguration$.next(mockReportConfig);
    });

    it('should set WbsCategoryId to null when no isWBSGrouping entry exists', (done) => {
      const definitionWithoutWbsGrouping: BidBreakdownDefinition = {
        ...mockBidBreakdownDefinition,
        groupedBy: [{ fieldName: 'Phase', categoryId: null, isWBSGrouping: false, order: 0 }],
      };
      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(definitionWithoutWbsGrouping);

      service.embedConfig$.subscribe((config) => {
        const find = (name: string) => config.parameterValues?.find((p) => p.name === name)?.value;
        expect(find('WbsCategoryId')).toBeNull();
        done();
      });

      reportConfiguration$.next(mockReportConfig);
    });

    it('should not emit when no BidBreakdownDefinition is selected', () => {
      selectedEstimateSignal.set(mockEstimate);
      // selectedBidBreakdownDefinitionSignal remains null
      reportConfiguration$.next(mockReportConfig);

      const emits: any[] = [];
      const sub = service.embedConfig$.subscribe((config) => emits.push(config));
      sub.unsubscribe();

      expect(emits).toHaveLength(0);
    });

    it('should not emit when reportConfiguration is null', () => {
      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);
      // reportConfiguration$ stays null

      const emits: any[] = [];
      const sub = service.embedConfig$.subscribe((config) => emits.push(config));
      sub.unsubscribe();

      expect(emits).toHaveLength(0);
    });

    it('should not emit when selectedEstimate is null', () => {
      // selectedEstimateSignal stays null (default)
      reportConfiguration$.next(mockReportConfig);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);

      const emits: any[] = [];
      const sub = service.embedConfig$.subscribe((config) => emits.push(config));
      sub.unsubscribe();

      expect(emits).toHaveLength(0);
    });

    it('should emit only once (take(1))', () => {
      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);
      reportConfiguration$.next(mockReportConfig);

      const emits: any[] = [];
      const sub = service.embedConfig$.subscribe((config) => emits.push(config));

      // Second emission — should be ignored because of take(1)
      reportConfiguration$.next({ ...mockReportConfig, id: 'second-emission' });
      sub.unsubscribe();

      expect(emits).toHaveLength(1);
    });

    it('should set tokenType to Embed', (done) => {
      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);

      service.embedConfig$.subscribe((config) => {
        // pbi.models.TokenType.Embed = 1
        expect(config.tokenType).toBe(1);
        done();
      });

      reportConfiguration$.next(mockReportConfig);
    });

    it('should use empty string for currency symbol when no currency part is found', (done) => {
      jest
        .spyOn(Intl.NumberFormat.prototype, 'formatToParts')
        .mockReturnValue([{ type: 'integer', value: '0' }] as Intl.NumberFormatPart[]);

      selectedEstimateSignal.set(mockEstimate);
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);

      service.embedConfig$.subscribe((config) => {
        const currencyParam = config.parameterValues?.find((p) => p.name === 'Currency');
        expect(currencyParam?.value).toEqual('');
        jest.restoreAllMocks();
        done();
      });

      reportConfiguration$.next(mockReportConfig);
    });
  });
});
