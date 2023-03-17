import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlternateListGridComponent } from './alternate-list-grid.component';

describe('AlternateListGridComponent', () => {
  let component: AlternateListGridComponent;
  let fixture: ComponentFixture<AlternateListGridComponent>;
const mockDate = {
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
  altItems: []
}
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlternateListGridComponent ]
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

  it('should get Alternate Items Count value as 0', () => {
    fixture = TestBed.createComponent(AlternateListGridComponent);
    component = fixture.componentInstance; 
    component.crossReferencePopUpData=mockDate
    spyOn(component, 'getAlternateItemsCount').and.callThrough();
    const result = component.getAlternateItemsCount();
    expect(result).toEqual(0); 
  });
});
