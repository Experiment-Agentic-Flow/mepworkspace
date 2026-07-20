import { TestBed } from '@angular/core/testing';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { SourceCellTemplateComponent } from './source-cell-template.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ItemSourceType } from '@hcworkspace/shared/estimating/content/assembly-library/model';

describe('SourceCellTemplateComponent', () => {
  beforeEach(async () => {
    const estimatesApi = MockService(EstimatesApi, {
      selectedEstimateIndustry: signal(Industry.Electrical),
    });

    const featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicense: signal(false),
    });

    await TestBed.configureTestingModule({
      imports: [SourceCellTemplateComponent],
      providers: [
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    TestBed.overrideComponent(SourceCellTemplateComponent, {
      set: {
        imports: [],
      },
    });
  });

  describe('getSourceText', () => {
    it("should return catalog as Luckins if line item's source is Topaz and region is UK", () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateIndustry = signal(Industry.Electrical);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText({
        source: ItemSourceType.Topaz,
      });

      expect(catalog).toEqual(Catalog.Luckins);
    });

    it("should return catalog as TopazComponent if line item's source is Topaz and region is not UK", () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateIndustry = signal(Industry.Electrical);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(false);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText({
        source: ItemSourceType.Topaz,
      });

      expect(catalog).toEqual(Catalog.TopazComponent);
    });

    it("should return catalog as TopazComponent if line item's source is Topaz and region is not UK and selectedEstimateIndustry Mechanical", () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateIndustry = signal(Industry.Mechanical);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(false);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText({
        source: ItemSourceType.Topaz,
      });

      expect(catalog).toEqual(Catalog.TopazComponent);
    });

    it("should return Custom Library if line item's source is ContentListManager", () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateIndustry = signal(Industry.Electrical);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(false);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText({
        source: ItemSourceType.ContentListManager,
      });

      expect(catalog).toEqual('CustomLibrary');
    });

    it('should return The items source if not any of the other conditions', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateIndustry = signal(Industry.Electrical);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicense = signal(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText({
        source: 'test source',
      });

      expect(catalog).toEqual('test source');
    });
  });
});
