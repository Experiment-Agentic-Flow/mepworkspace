import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponseStatusCellTemplateComponent } from './response-status-cell-template.component';

describe('PriceRequestListGridComponent', () => {
  let component: ResponseStatusCellTemplateComponent;
  let fixture: ComponentFixture<ResponseStatusCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResponseStatusCellTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ResponseStatusCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const columnMockData = [
    {
      dataField: 'matchStatus',
      expectedValue: 'Main Price',
    },
    {
      dataField: 'responseStatus',
      expectedValue: 'Matched by It',
    },
  ];

  const mockObj = {
    "qty":2314,
    "reqUpc":119,
    "reqManufacturer":"Industry-1",
    "reqManufacturerCatalogCode":"ABCD",
    "alt":100,
    "resUpc":12345,
    "resManufacturer":"ArlingtonIndustries",
    "resManufacturerCatalogCode":"SG38",
    "description":"1/8 Saddle Grip",
    "price":"$54.84",
    "uom":"M",
    "matchStatus":"Main Price",
    "responseStatus":"Matched by It"
};

  describe('getValue', () => {
    columnMockData.forEach((testData) => {
      it(`should get the value for dataField : ${testData.dataField}`, () => {
        const fixture = TestBed.createComponent(ResponseStatusCellTemplateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getValue').and.callThrough();
        const result = component.getValue(mockObj, testData.dataField);
        expect(result).toEqual(testData.expectedValue);
      });
    });
  });
});
