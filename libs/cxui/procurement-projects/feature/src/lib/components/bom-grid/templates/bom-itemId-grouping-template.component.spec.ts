import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DxTemplateModule } from "devextreme-angular";
import { MockModule } from "ng-mocks";
import { BomItemIdGroupingTemplateComponent } from "./bom-itemId-grouping-template.component";

describe('BomItemIdGroupingTemplateComponent', () => {
    let component: BomItemIdGroupingTemplateComponent;
    let fixture: ComponentFixture<BomItemIdGroupingTemplateComponent>;
  
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [MockModule(DxTemplateModule)],
        declarations: [BomItemIdGroupingTemplateComponent],
      }).compileComponents();
    });
  
    beforeEach(() => {
      fixture = TestBed.createComponent(BomItemIdGroupingTemplateComponent);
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
                      itemDescription: 'Item Description',
                      itemType: 'Item Type'
                  }
              ]
          }
      };
      const expectedResult = 'Manufacturer / Catalog Number / Item Description / Item Type';

      expect(component.displayItemSummary(rowData)).toEqual(expectedResult);
    });

    it('displayItemSummary() should return composed string from bom item properties when collapse is active', () => {
        const rowData = <any> {
            data: {
                collapsedItems: [
                    {
                        manufacturerName: 'Manufacturer',
                        catalogNumber: 'Catalog Number',
                        itemDescription: 'Item Description',
                        itemType: 'Item Type'
                    }
                ]
            }
        };
        const expectedResult = 'Manufacturer / Catalog Number / Item Description / Item Type';
  
        expect(component.displayItemSummary(rowData)).toEqual(expectedResult);
    });
});