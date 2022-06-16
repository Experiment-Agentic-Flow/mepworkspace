import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DxTemplateModule } from "devextreme-angular";
import { MockModule } from "ng-mocks";
import { BomComponentIdGroupingTemplateComponent } from "./bom-componentid-grouping-template.component";

describe('BomComponentIdGroupingTemplateComponent', () => {
    let component: BomComponentIdGroupingTemplateComponent;
    let fixture: ComponentFixture<BomComponentIdGroupingTemplateComponent>;
  
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [MockModule(DxTemplateModule)],
        declarations: [BomComponentIdGroupingTemplateComponent],
      }).compileComponents();
    });
  
    beforeEach(() => {
      fixture = TestBed.createComponent(BomComponentIdGroupingTemplateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  
    it('displayItemSummary() should return composed string from bom item properties when no collapse is active', () => {
      const rowData = <any> {
          data: {
              items: [
                  {
                      manufacturerName: 'Manufacturer',
                      catalogNumber: 'Catalog Number',
                      itemDescription: undefined,
                      itemType: 'Item Type'
                  }
              ]
          }
      };
      const expectedResult = 'Manufacturer / Catalog Number / Item Type';

      expect(component.displayItemSummary(rowData)).toEqual(expectedResult);
    });

    it('displayItemSummary() should return composed string from bom item properties when collapse is active', () => {
        const rowData = <any> {
            data: {
                collapsedItems: [
                    {
                        manufacturerName: 'Manufacturer',
                        catalogNumber: 'Catalog Number',
                        itemDescription: undefined,
                        itemType: 'Item Type'
                    }
                ]
            }
        };
        const expectedResult = 'Manufacturer / Catalog Number / Item Type';
  
        expect(component.displayItemSummary(rowData)).toEqual(expectedResult);
    });
});