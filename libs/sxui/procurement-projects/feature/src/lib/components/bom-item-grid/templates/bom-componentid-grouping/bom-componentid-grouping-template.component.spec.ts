import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { DxTemplateModule } from "devextreme-angular";
import { MockModule } from "ng-mocks";
import { BomComponentIdGroupingTemplateComponent } from "./bom-componentid-grouping-template.component";
import { TranslocoService, TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";

describe('BomComponentIdGroupingTemplateComponent', () => {
    let component: BomComponentIdGroupingTemplateComponent;
    let fixture: ComponentFixture<BomComponentIdGroupingTemplateComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [MockModule(DxTemplateModule), 
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule
        ],
        declarations: [BomComponentIdGroupingTemplateComponent],
        providers: [
          provideZoneChangeDetection()
        ]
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
                      itemType: 'Item Type',
                      componentId: 'componentId'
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
                        itemType: 'Item Type',
                        componentId: 'componentId'
                    }
                ]
            }
        };
        const expectedResult = 'Manufacturer / Catalog Number / Item Type';

        expect(component.displayItemSummary(rowData)).toEqual(expectedResult);
    });

    [
      "MISSING",
      "",
      undefined,
      null
    ].forEach((componentId) => {
    it('displayItemSummary() should return notMatched message', () => {
      const rowData = <any> {
          data: {
              items: [
                  {
                      manufacturerName: 'Manufacturer',
                      catalogNumber: 'Catalog Number',
                      itemDescription: undefined,
                      itemType: 'Item Type',
                      componentId: componentId
                  }
              ]
          }
      };
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translateObject = jasmine
            .createSpy('translateObject')
            .and.returnValue(<any>'Items not matched');

      expect(component.displayItemSummary(rowData)).toEqual("Items not matched");
    });
  })
});
