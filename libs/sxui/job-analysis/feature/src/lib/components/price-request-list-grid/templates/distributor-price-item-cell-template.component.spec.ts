import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributorPriceItemCellTemplateComponent } from './distributor-price-item-cell-template.component';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('PriceRequestListGridComponent', () => {
  let component: DistributorPriceItemCellTemplateComponent;
  let fixture: ComponentFixture<DistributorPriceItemCellTemplateComponent>;

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  const columnMockData = [
    {
      dataField: 'mainItem',
      expectedKey: 'mainItem',
      expectedValue: 11,
    },
    {
      dataField: 'altOnly',
      expectedKey: 'altOnly',
      expectedValue: 12,
    },
    {
      dataField: 'noPrice',
      expectedKey: 'noPrice',
      expectedValue: 13,
    },
    {
      dataField: 'noMatch',
      expectedKey: 'noMatch',
      expectedValue: 14,
    },
  ];

  const cellData = {
    id: '4232132322',
    branch: 'Trade Service Dispatch1',
    requestType: 'Quotes',
    requested: '2020-04-30T02:15:12.356Z',
    contractor: 'Contractor Name',
    requestedBy: 'user1',
    priceColumn: 'Price1',
    items: 10,
    mainItem: 11,
    altOnly: 12,
    noPrice: 13,
    noMatch: 14,
    mainItemPercentage: 11,
    altOnlyPercentage: 12,
    noPricePercentage: 13,
    noMatchPercentage: 14,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DistributorPriceItemCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributorPriceItemCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('calling methods to get value and class', () => {
    columnMockData.forEach((testData) => {
      it(`should get the class for dataField : item-chip-${testData.dataField}`, () => {
        const fixture = TestBed.createComponent(DistributorPriceItemCellTemplateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.dataField);
        const expectedData = 'item-chip-' + testData.expectedKey.replace(/\s/g, '').toLocaleLowerCase();
        expect(result).toEqual(expectedData);
      });

      [true, false].forEach((flag: boolean) => {
        it(`should return value for the data field-${testData.dataField}`, () => {
          const fixture = TestBed.createComponent(DistributorPriceItemCellTemplateComponent);
          const component = fixture.componentInstance;
          spyOn(component, 'getValue').and.callThrough();
          const result = component.getValue(cellData, testData.dataField, flag);
          const expectedData = flag ? testData.expectedValue : `${testData.expectedValue} %`;
          expect(result).toEqual(expectedData);
        });
      });
    });
  });
});
