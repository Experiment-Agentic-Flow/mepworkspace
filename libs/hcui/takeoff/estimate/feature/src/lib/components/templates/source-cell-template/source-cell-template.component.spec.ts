import { TestBed, waitForAsync } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SourceCellTemplateComponent } from './source-cell-template.component';

describe('SourceCellTemplateComponent', () => {
  const applicationSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
    region$: EMPTY,
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SourceCellTemplateComponent],
      providers: [{ provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub }],
    }).compileComponents();
  }));

  describe('getCatalog', () => {
    it("should return catalog as custom assembly if line item's catalog is custom and line item is assembly", () => {
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getCatalog(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Custom,
      });

      expect(catalog).toEqual(Catalog.CustomAssembly);
    });

    it("should return catalog as same as line item's catalog if line item is not assembly", () => {
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getCatalog(<EstimateLineItem>{
        isAssembly: false,
        catalog: Catalog.Topaz,
      });

      expect(catalog).toEqual(Catalog.Topaz);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not custom", () => {
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getCatalog(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Assemblies,
      });

      expect(catalog).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as Luckins if line item's catalog is Topaz Component and region is UK", () => {
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.region$ = of('UK');
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getCatalog(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(catalog).toEqual(Catalog.Luckins);
    });

    it("should return catalog as same as line item's catalog if line item's catalog is not Topaz Component", () => {
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.region$ = of('UK');
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getCatalog(<EstimateLineItem>{
        catalog: Catalog.Assemblies,
      });

      expect(catalog).toEqual(Catalog.Assemblies);
    });

    it("should return catalog as same as line item's catalog if region is not UK", () => {
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.region$ = of('CA');
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getCatalog(<EstimateLineItem>{
        catalog: Catalog.TopazComponent,
      });

      expect(catalog).toEqual(Catalog.TopazComponent);
    });
  });
});
