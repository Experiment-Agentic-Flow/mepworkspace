import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { SourceCellTemplateComponent } from './source-cell-template.component';

describe('SourceCellTemplateComponent', () => {
  const stateServiceStub = MockService(StateService, {
    contentViewType$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SourceCellTemplateComponent],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
    }).compileComponents();
  });

  describe('getSourceText', () => {
    it("should return catalog as custom assembly if line item's catalog is custom and line item is assembly", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.featureDevEditAssemblyAfterTO$ = of(false);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Custom,
      });

      expect(catalog).toEqual(Catalog.CustomAssembly);
    });

    it("should return catalog as Estimate assembly if line item's catalog is custom and line item is assembly and feature edit assembly is enabled", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.featureDevEditAssemblyAfterTO$ = of(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Custom,
      });

      expect(catalog).toEqual(Catalog.EstimateAssembly);
    });

    it("should return catalog as same as line item's catalog if line item is not assembly", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.featureDevEditAssemblyAfterTO$ = of(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: false,
        catalog: Catalog.Topaz,
      });

      expect(catalog).toEqual(Catalog.Topaz);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not custom", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.featureDevEditAssemblyAfterTO$ = of(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Assemblies,
      });

      expect(catalog).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as Luckins if line item's catalog is Topaz Component and region is UK", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.featureDevEditAssemblyAfterTO$ = of(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(catalog).toEqual(Catalog.Luckins);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not Topaz Component", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.featureDevEditAssemblyAfterTO$ = of(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.Assemblies,
      });

      expect(catalog).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as same as line item's catalog if region is not UK", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      stateService.featureDevEditAssemblyAfterTO$ = of(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(catalog).toEqual(Catalog.TopazComponent);
    });

    it("should return CustomLibrary when catalog is ItemLibrary", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      stateService.featureDevEditAssemblyAfterTO$ = of(true);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.ItemLibrary,
      });

      expect(catalog).toEqual('CustomLibrary');
    });
  });
});
