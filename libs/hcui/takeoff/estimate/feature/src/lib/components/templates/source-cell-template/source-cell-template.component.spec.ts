import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SourceCellTemplateComponent } from './source-cell-template.component';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ContentViewTypeService } from '../../../services/content-view-type.service';

describe('SourceCellTemplateComponent', () => {

  const contentViewTypeServiceStub = MockService(ContentViewTypeService, {
    viewType$: of(ContentViewType.UK),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SourceCellTemplateComponent],
      providers: [
        { provide: ContentViewTypeService, useValue: contentViewTypeServiceStub },
      ],
    }).compileComponents();
  });

  describe('getSourceText', () => {
    it("should return catalog as EstimateAssembly if line item's catalog is custom and line item is assembly", () => {      
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Custom,
      });

      expect(catalog).toEqual(Catalog.EstimateAssembly);
    });

    it("should return catalog as EstimateItems if line item's catalog is custom and line item is not an assembly", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: false,
        catalog: Catalog.Custom,
      });

      expect(catalog).toEqual('EstimateItems');
    });

    it("should return catalog as same as line item's catalog if line item is not assembly", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: false,
        catalog: Catalog.Topaz,
      });

      expect(catalog).toEqual(Catalog.Topaz);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not custom", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Assemblies,
      });

      expect(catalog).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as Luckins if line item's catalog is Topaz Component and region is UK", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(catalog).toEqual(Catalog.Luckins);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not Topaz Component", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.Assemblies,
      });

      expect(catalog).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as same as line item's catalog if region is not UK", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(catalog).toEqual(Catalog.TopazComponent);
    });

    it("should return CustomLibrary when catalog is ItemLibrary", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.ItemLibrary,
      });

      expect(catalog).toEqual('CustomLibrary');
    });
  });
});
