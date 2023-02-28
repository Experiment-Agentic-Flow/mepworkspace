import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributorPriceItemCellTemplateComponent } from './distributor-price-item-cell-template.component';

describe('PriceRequestListGridComponent', () => {
  let component: DistributorPriceItemCellTemplateComponent;
  let fixture: ComponentFixture<DistributorPriceItemCellTemplateComponent>;

  const statusMockData = [
    {
      dataField: 'mainItem',
      expectedValue: 'mainItem',
    },
    {
      dataField: 'altOnly',
      expectedValue: 'altOnly',
    },
    {
      dataField: 'noPrice',
      expectedValue: 'noPrice',
    },
    {
      dataField: 'noMatch',
      expectedValue: 'noMatch',
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DistributorPriceItemCellTemplateComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(DistributorPriceItemCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getStatusColorClass', () => {
    statusMockData.forEach((testData) => {
      it(`should get the class for dataField : item-chip-${testData.dataField}`, () => {
        const fixture = TestBed.createComponent(DistributorPriceItemCellTemplateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.dataField);
        expect(result).toEqual('item-chip-' + testData.expectedValue.replace(/\s/g, '').toLocaleLowerCase());
      });
    });
  });
});
