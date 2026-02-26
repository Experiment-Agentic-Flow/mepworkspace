import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SourceCellTemplateComponent } from './source-cell-template.component';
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
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  describe('getSourceText', () => {
    it("should return catalog as EstimateAssembly if line item's catalog is custom and line item is assembly", () => {      
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Custom,
      });

      expect(soruceText).toEqual(Catalog.EstimateAssembly);
    });

    it("should return catalog as EstimateItems if line item's catalog is custom and line item is not an assembly", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: false,
        catalog: Catalog.Custom,
      });

      expect(soruceText).toEqual('EstimateItems');
    });

    it("should return catalog as same as line item's catalog if line item is not assembly", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: false,
        catalog: Catalog.Topaz,
      });

      expect(soruceText).toEqual(Catalog.Topaz);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not custom", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Assemblies,
      });

      expect(soruceText).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as Luckins if line item's catalog is Topaz Component and region is UK", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(soruceText).toEqual(Catalog.Luckins);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not Topaz Component", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.Assemblies,
      });

      expect(soruceText).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as same as line item's catalog if region is not UK", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(soruceText).toEqual(Catalog.TopazComponent);
    });

    it("should return CustomLibrary when catalog is ItemLibrary", () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.ItemLibrary,
      });

      expect(soruceText).toEqual('CustomLibrary');
    });

    it('should return Designation when catalog is AssemblyLibrary and AssemblyCategory is Designation', () => {
      const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.AssemblyLibrary,
        assemblyCategory: AssemblyCategory.Designation,
      });

      expect(soruceText).toEqual(AssemblyCategory.Designation);
    });

     it('should return AssemblyLibrary when catalog is AssemblyLibrary and AssemblyCategory is not a Designation', () => {
       const contentViewTypeServiceStub = TestBed.inject(ContentViewTypeService);
      contentViewTypeServiceStub.viewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.AssemblyLibrary,
      });

      expect(soruceText).toEqual('AssemblyLibrary');
    });
  });
});
