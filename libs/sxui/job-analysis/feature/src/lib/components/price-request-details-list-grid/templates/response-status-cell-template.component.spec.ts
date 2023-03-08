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
      value: 'Alt Only Price',
      expectedClass: 'altonlyprice',
    },
    {
      value: 'Main Price',
      expectedClass: 'mainprice',
    },
    {
      value: 'No Dist Price',
      expectedClass: 'nodistprice',
    },
    {
      value: 'No Match',
      expectedClass: 'nomatch',
    }
  ];

  describe('getStatusColorClass', () => {
    columnMockData.forEach((testData) => {
      it(`should get the class for value : ${testData.value}`, () => {
        const fixture = TestBed.createComponent(ResponseStatusCellTemplateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.value);
        expect(result).toEqual(testData.expectedClass);
      });
    });
  });
});
