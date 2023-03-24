import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlternateListGridComponent } from './alternate-list-grid.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('AlternateListGridComponent', () => {
  let component: AlternateListGridComponent;
  let fixture: ComponentFixture<AlternateListGridComponent>;
const mockDate = [
  {
    "id": 1,
    "qty": 2314,
    "reqUpc": 119,
    "reqManufacturer": "Industry-1",
    "reqManufacturerCatalogCode": "ABCD",
    "alt": 4,
    "resUpc": 12345,
    "resManufacturer": "ArlingtonIndustries",
    "resManufacturerCatalogCode": "SG38",
    "description": "1/8 Saddle Grip",
    "price": "$54.84",
    "uom": "M",
    "matchStatus": "Main Price",
    "responseStatus": "Alternate Match",
    "altItems": [
        {
            "id": 11,
            "qty": null,
            "reqUpc": null,
            "reqManufacturer": "",
            "reqManufacturerCatalogCode": "",
            "alt": null,
            "resUpc": 12345,
            "resManufacturer": "ArlingtonIndustries",
            "resManufacturerCatalogCode": "SG38",
            "description": "1/8 Saddle Grip",
            "price": "$54.84",
            "alternateSource":"Trimble",
            "uom": "M",
            "matchStatus": "",
            "responseStatus": ""
        }
      ]
      },
  {
  id: 3,
  qty: 2316,
  reqUpc: 105,
  reqManufacturer: "Industry-3",
  reqManufacturerCatalogCode: "DC",
  alt: 0,
  resUpc: 12347,
  resManufacturer: "ANIndustries",
  resManufacturerCatalogCode: "SG38",
  description: "3/8 Saddle Grip",
  price: "$44.84",
  uom: "D",
  matchStatus: "Main Price",
  responseStatus: "Ambiguous Match Manufacturer",
  altItems: [],
},

]
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [ AlternateListGridComponent ],
      providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlternateListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit true when click on add items button', () => {
    fixture = TestBed.createComponent(AlternateListGridComponent);
    component = fixture.componentInstance;
    const emitSpy = spyOn(component.showAddItemView, 'emit');
    component.onAddItemClick();

    expect(emitSpy).toHaveBeenCalled();
  });


  describe('getAlternateItemsCountText', () => {
    it('should get Alternate Items Count value as 0 Items Found', () => {
      const transloco = TestBed.inject(TranslocoService);
      fixture = TestBed.createComponent(AlternateListGridComponent);
      component = fixture.componentInstance; 
      component.crossReferencePopUpData=mockDate[1]
      spyOn(component, 'getAlternateItemsCountText').and.callThrough();
      const result = component.getAlternateItemsCountText();
      expect(result).toEqual("0 en.jobAnalysis.jobAnalysisListGrid.itemsFound"); 
    });

    it('should get Alternate Items Count value as 1 Items', () => {
      const transloco = TestBed.inject(TranslocoService);
      fixture = TestBed.createComponent(AlternateListGridComponent);
      component = fixture.componentInstance; 
      component.crossReferencePopUpData=mockDate[0]
      spyOn(component, 'getAlternateItemsCountText').and.callThrough();
      const result = component.getAlternateItemsCountText();
      expect(result).toEqual("1 en.jobAnalysis.jobAnalysisListGrid.items"); 
    });
  })
});
