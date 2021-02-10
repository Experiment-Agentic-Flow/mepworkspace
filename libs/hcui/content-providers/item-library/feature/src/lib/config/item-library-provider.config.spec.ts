import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ItemLibrarySearchProvider } from '../adapters/item-library-search-provider.adapter';
import { ItemLibraryProviderConfig } from './item-library-provider.config';

describe('Item Library Provider Config', () => {

  beforeEach(() => {
    const itemLibrarySearchProviderStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: null } }),
      translate(item) { return item; }
    };

    const stateServiceStub = {
      selectedEstimates$: of(<any>{ industry: DiscriminatorIndustry.Mechanical })
    };

    const licenseFacadeStub = {
      loaded$: of(true),
      featureFlagData$: of({
        TruEst_UKLicense: false,
        TruEst_SwissLicense: false
      })
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        ItemLibraryProviderConfig,
        { provide: ItemLibrarySearchProvider, useFactory: () => itemLibrarySearchProviderStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    });
  });

  describe('constructor()', () => {
    let mockStateService;
    let mockLicenseFacade;

    beforeEach(() => {
      mockStateService = TestBed.inject(StateService);
      mockLicenseFacade = TestBed.inject(LicenseFacade);
    });

    it('should create', () => {
      const subject = TestBed.inject(ItemLibraryProviderConfig);

      expect(subject).toBeDefined();
    });

    it('should configure the content provider name', () => {
      const subject = TestBed.inject(ItemLibraryProviderConfig) as ItemLibraryProviderConfig;

      expect(subject.providerName).toBeDefined();
    });

    it('should configure the content provider key', () => {
      const subject = TestBed.inject(ItemLibraryProviderConfig) as ItemLibraryProviderConfig;

      expect(subject.providerKey).toBeDefined();
    });

    it('should configure the content search provider', () => {
      const mockSearchProvider = TestBed.inject(ItemLibrarySearchProvider);
      const subject = TestBed.inject(ItemLibraryProviderConfig) as ItemLibraryProviderConfig;

      expect(subject.searchAdapter).toBe(mockSearchProvider);
    });

    it('leave selectedEstimateIndustry as undefined if selectedEstimate is null', () => {
      mockStateService.selectedEstimates$ = of(null);

      const subject = TestBed.inject(ItemLibraryProviderConfig) as ItemLibraryProviderConfig;

      expect(subject.selectedEstimateIndustry).toBe(undefined);
    });
  });

  describe('getGridColumns()', () => {
    let mockStateService;
    let mockLicenseFacade;

    beforeEach(() => {
      mockStateService = TestBed.inject(StateService);
      mockLicenseFacade = TestBed.inject(LicenseFacade);
    });

    it('should not return \'material\', \'itemType\' and \'size\' columns if licence is Swiss', () => {
      mockLicenseFacade.featureFlagData$ = of({
        TruEst_UKLicense: false,
        TruEst_SwissLicense: true
      });

      const subject = TestBed.inject(ItemLibraryProviderConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;

      const columns = columnDefs.filter(col => ['material', 'itemType', 'size'].includes(col.dataField));
      expect(columns.length).toEqual(0);
    });

    it('should not return \'material\' and \'itemType\' if licence is UK', () => {
      mockLicenseFacade.featureFlagData$ = of({
        TruEst_UKLicense: true,
        TruEst_SwissLicense: false
      });

      const subject = TestBed.inject(ItemLibraryProviderConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;

      const columns = columnDefs.filter(col => ['material', 'itemType'].includes(col.dataField));
      expect(columns.length).toEqual(0);
    });

    it('should not return \'material\' column if the estimate industry is Electrical', () => {
      mockStateService.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ItemLibraryProviderConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;

      const columns = columnDefs.filter(col => ['material'].includes(col.dataField));
      expect(columns.length).toEqual(0);
    });

    it('should return all the columns', () => {
      const subject = TestBed.inject(ItemLibraryProviderConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;
      expect(columnDefs.length).toEqual(9);
    })
  });
});
