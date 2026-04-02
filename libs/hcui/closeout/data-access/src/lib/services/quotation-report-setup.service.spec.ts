import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { CloseoutFacade } from '../+state/closeout.facade';
import { QuotationReportSetupService } from './quotation-report-setup.service';

describe('QuotationReportSetupService', () => {
  let service: QuotationReportSetupService;
  let reportsFacade: ReportsFacade;
  let closeoutFacade: CloseoutFacade;
  let estimatesApi: EstimatesApi;
  let mepAuthenticateApi: AuthenticateApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let translocoService: TranslocoService;

  let reportConfiguration$: BehaviorSubject<ReportConfiguration | null>;
  let selectedEstimateSignal: WritableSignal<Estimate | null>;
  let finalPricingTotal: WritableSignal<number | null>;
  let snapshotQueryParams: { type?: string };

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

  beforeEach(() => {
    reportConfiguration$ = new BehaviorSubject<ReportConfiguration | null>(null);
    selectedEstimateSignal = signal<Estimate | null>(null);
    finalPricingTotal = signal<number | null>(null);
    snapshotQueryParams = { type: 'WorkBreakdown4' };

    reportsFacade = MockService(ReportsFacade, {
      reportConfiguration$: reportConfiguration$.asObservable(),
      getReportEmbedConfig: jest.fn(),
    });
    closeoutFacade = MockService(CloseoutFacade, {
      quotationReportFinalPricingTotal: finalPricingTotal,
      discardQuotationSnapshot: jest.fn(),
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

    TestBed.configureTestingModule({
      providers: [
        QuotationReportSetupService,
        { provide: ReportsFacade, useValue: reportsFacade },
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: AuthenticateApi, useValue: mepAuthenticateApi },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: TranslocoService, useValue: translocoService },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParams: snapshotQueryParams } } },
      ],
    });
    service = TestBed.inject(QuotationReportSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('initialize() should call reportsFacade.getReportEmbedConfig with the quotation endpoint', () => {
    service.initialize();
    expect(reportsFacade.getReportEmbedConfig).toHaveBeenCalledWith('/quotation/quotationEmbedConfig');
  });

  it('cleanup() should call closeoutFacade.discardQuotationSnapshot', () => {
    service.cleanup();
    expect(closeoutFacade.discardQuotationSnapshot).toHaveBeenCalled();
  });

  it('embedConfig$ should emit configuration when reportConfiguration, estimate, and finalPricingTotal are present', (done) => {
    finalPricingTotal.set(4500);
    selectedEstimateSignal.set(mockEstimate);

    service.embedConfig$.subscribe((config) => {
      expect(config.embedUrl).toEqual(mockReportConfig.embedUrl);
      expect(config.accessToken).toEqual(mockReportConfig.embedToken.token);
      expect(config.id).toEqual(mockReportConfig.id);

      const totalParam = config.parameterValues.find((p) => p.name === 'TotalPrice');
      expect(totalParam?.value).toEqual('4500');

      const wbsParam = config.parameterValues.find((p) => p.name === 'WbsCategory');
      expect(wbsParam?.value).toEqual('WorkBreakdown4');

      done();
    });

    reportConfiguration$.next(mockReportConfig);
  });

  it('embedConfig$ should not emit when quotationReportFinalPricingTotal signal is null', () => {
    // finalPricingTotal is null (default)
    selectedEstimateSignal.set(mockEstimate);
    reportConfiguration$.next(mockReportConfig);

    const emits: any[] = [];
    const sub = service.embedConfig$.subscribe((config) => emits.push(config));
    sub.unsubscribe();

    expect(emits).toHaveLength(0);
  });

  it('embedConfig$ should not emit when selectedEstimate is null', () => {
    finalPricingTotal.set(4500);
    // selectedEstimateSignal stays null (default)
    reportConfiguration$.next(mockReportConfig);

    const emits: any[] = [];
    const sub = service.embedConfig$.subscribe((config) => emits.push(config));
    sub.unsubscribe();

    expect(emits).toHaveLength(0);
  });

  it('embedConfig$ should set WbsCategory value to null when route type is not a valid BreakdownType', (done) => {
    snapshotQueryParams.type = 'NotAValidBreakdownType';
    finalPricingTotal.set(4500);
    selectedEstimateSignal.set(mockEstimate);

    service.embedConfig$.subscribe((config) => {
      const wbsParam = config.parameterValues.find((p) => p.name === 'WbsCategory');
      expect(wbsParam?.value).toBeNull();
      done();
    });

    reportConfiguration$.next(mockReportConfig);
  });

  it('embedConfig$ should use empty string for currency symbol when no currency part is found', (done) => {
    jest
      .spyOn(Intl.NumberFormat.prototype, 'formatToParts')
      .mockReturnValue([{ type: 'integer', value: '0' }] as Intl.NumberFormatPart[]);

    finalPricingTotal.set(4500);
    selectedEstimateSignal.set(mockEstimate);

    service.embedConfig$.subscribe((config) => {
      const currencyParam = config.parameterValues.find((p) => p.name === 'Currency');
      expect(currencyParam?.value).toEqual('');
      jest.restoreAllMocks();
      done();
    });

    reportConfiguration$.next(mockReportConfig);
  });

  it('embedConfig$ TotalPrice should default to 0 when quotationReportFinalPricingTotal returns null inside map', (done) => {
    // Signal returns 4500 in filter (passes), then null in map (triggers ?? 0 fallback)
    let callCount = 0;
    (closeoutFacade as any).quotationReportFinalPricingTotal = jest.fn().mockImplementation(() => {
      callCount++;
      return callCount === 1 ? 4500 : null;
    });

    selectedEstimateSignal.set(mockEstimate);

    service.embedConfig$.subscribe((config) => {
      const totalParam = config.parameterValues.find((p) => p.name === 'TotalPrice');
      expect(totalParam?.value).toEqual('0');
      done();
    });

    reportConfiguration$.next(mockReportConfig);
  });
});
