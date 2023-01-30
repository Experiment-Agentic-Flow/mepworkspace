import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchAdapter } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ContentProviderItemLibraryFeatureStateService } from '../application-services/state.service';
import { featureScopeName } from '../transloco.scope';
import { ItemLibrarySearchConfig } from './item-library-search.config';

describe('ItemLibrarySearchConfig', () => {
  const translocoServiceStub = {
    selectTranslate(key) {
      return of('');
    },
  };

  const stateServiceStub = {
    currentIndustry$: of(DiscriminatorIndustry.Electrical),
    featureFlagData$: of({
      TruEst_UKLicense: false,
      TruEst_SwissLicense: false,
    }),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ItemLibrarySearchConfig,
        { provide: ItemLibrarySearchAdapter, useFactory: () => MockService(ItemLibrarySearchAdapter) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        {
          provide: ContentProviderItemLibraryFeatureStateService,
          useFactory: () => stateServiceStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ItemLibrarySearchConfig);
    expect(subject).toBeDefined();
  });

  describe('getGridColumns()', () => {
    let mockStateService;

    beforeEach(() => {
      mockStateService = TestBed.inject(ContentProviderItemLibraryFeatureStateService);
    });

    it("should not return 'material', 'itemType' and 'size' columns if licence is Swiss", () => {
      mockStateService.featureFlagData$ = of({
        TruEst_UKLicense: false,
        TruEst_SwissLicense: true,
      });

      const subject = TestBed.inject(ItemLibrarySearchConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;

      const columns = columnDefs.filter((col) => ['material', 'itemType', 'size'].includes(col.dataField));
      expect(columns.length).toEqual(0);
    });

    it("should not return 'material' and 'itemType' if licence is UK", () => {
      mockStateService.featureFlagData$ = of({
        TruEst_UKLicense: true,
        TruEst_SwissLicense: false,
      });

      const subject = TestBed.inject(ItemLibrarySearchConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;

      const columns = columnDefs.filter((col) => ['material', 'itemType'].includes(col.dataField));
      expect(columns.length).toEqual(0);
    });

    it("should not return 'material' column if the estimate industry is Electrical", () => {
      mockStateService.currentIndustry$ = of(DiscriminatorIndustry.Electrical);

      const subject = TestBed.inject(ItemLibrarySearchConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;

      const columns = columnDefs.filter((col) => ['material'].includes(col.dataField));
      expect(columns.length).toEqual(0);
    });

    it('should return all the columns', () => {
      mockStateService.currentIndustry$ = of(DiscriminatorIndustry.Mechanical);
      mockStateService.featureFlagData$ = of({
        TruEst_UKLicense: false,
        TruEst_SwissLicense: false,
      });

      const subject = TestBed.inject(ItemLibrarySearchConfig);
      const columnDefs = subject.components.resultsComponent.componentConfig.columnDefinitions;

      expect(columnDefs.length).toEqual(10);
    });
  });
});
