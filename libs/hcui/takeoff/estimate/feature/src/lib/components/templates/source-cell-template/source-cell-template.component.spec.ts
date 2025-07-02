import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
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
    it("should return catalog as EstimateAssembly if line item's catalog is custom and line item is assembly", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Custom,
      });

      expect(soruceText).toEqual(Catalog.EstimateAssembly);
    });

    it("should return catalog as EstimateItems if line item's catalog is custom and line item is not an assembly", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: false,
        catalog: Catalog.Custom,
      });

      expect(soruceText).toEqual('EstimateItems');
    });

    it("should return catalog as same as line item's catalog if line item is not assembly", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: false,
        catalog: Catalog.Topaz,
      });

      expect(soruceText).toEqual(Catalog.Topaz);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not custom", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Assemblies,
      });

      expect(soruceText).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as Luckins if line item's catalog is Topaz Component and region is UK", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(soruceText).toEqual(Catalog.Luckins);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not Topaz Component", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.Assemblies,
      });

      expect(soruceText).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as same as line item's catalog if region is not UK", () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(soruceText).toEqual(Catalog.TopazComponent);
    });

    it('should return CustomLibrary when catalog is ItemLibrary', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.ItemLibrary,
      });

      expect(soruceText).toEqual('CustomLibrary');
    });

    it('should return Designation when catalog is AssemblyLibrary and AssemblyCategory is Designation', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.AssemblyLibrary,
        assemblyCategory: AssemblyCategory.Designation,
      });

      expect(soruceText).toEqual(AssemblyCategory.Designation);
    });

     it('should return AssemblyLibrary when catalog is AssemblyLibrary and AssemblyCategory is not a Designation', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const soruceText = fixture.componentInstance.getSourceText(<EstimateLineItem>{
        catalog: Catalog.AssemblyLibrary,
      });

      expect(soruceText).toEqual('AssemblyLibrary');
    });
  });
});
