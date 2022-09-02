import { TestBed, waitForAsync } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { SourceCellTemplateComponent } from './source-cell-template.component';

describe('SourceCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [SourceCellTemplateComponent],
      }).compileComponents();
    })
  );

  describe('getCatalog', () => {
    it("should return catalog as custom assembly if line item's catalog is custom and line item is assembly", () => {
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);

      const catalog = fixture.componentInstance.getCatalog(<EstimateLineItem>{
        isAssembly: true,
        catalog: Catalog.Custom,
      });

      expect(catalog).toEqual('CustomAssembly');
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
  });
});
