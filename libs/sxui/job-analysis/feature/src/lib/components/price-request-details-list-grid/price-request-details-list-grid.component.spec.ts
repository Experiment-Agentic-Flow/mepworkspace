import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PriceRequestDetailsListGridComponent } from './price-request-details-list-grid.component';

describe('PriceRequestDetailsListGridComponent', () => {
  let component: PriceRequestDetailsListGridComponent;
  let fixture: ComponentFixture<PriceRequestDetailsListGridComponent>;

  const translationMockData = [
    {
      count: 2,
      expected: 'items',
    },
    {
      count: 1,
      expected: 'item',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PriceRequestDetailsListGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslation', () => {
    translationMockData.forEach((testData) => {
      it(`should return translation for count: ${testData.count}`, () => {
        const fixture = TestBed.createComponent(PriceRequestDetailsListGridComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getTranslation').and.callThrough();
        const result = component.getTranslation(testData.count);
        expect(result).toEqual(testData.expected);
      });
    })
  });
});
