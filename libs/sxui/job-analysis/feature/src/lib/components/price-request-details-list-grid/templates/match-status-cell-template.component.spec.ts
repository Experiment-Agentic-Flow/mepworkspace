import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatchStatusCellTemplateComponent } from './match-status-cell-template.component';
import { Directive, Input } from '@angular/core';

describe('MatchStatusCellTemplateComponent', () => {
  let component: MatchStatusCellTemplateComponent;
  let fixture: ComponentFixture<MatchStatusCellTemplateComponent>;

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MatchStatusCellTemplateComponent, DxTemplateStubDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchStatusCellTemplateComponent);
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
        const fixture = TestBed.createComponent(MatchStatusCellTemplateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.value);
        expect(result).toEqual(testData.expectedClass);
      });
    });
  });
});
