import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';

describe('CountLengthCellTemplateComponent', () => {
  let component: CountLengthCellTemplateComponent;
  let fixture: ComponentFixture<CountLengthCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [CountLengthCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CountLengthCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Count,
      quantity: 2,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Length,
      quantity: 3,
    },
  ].forEach((testcase) => {
    it('getCountOrLength should return the quantity for each column when column name and measure type are the same', () => {
      const cellData = {
        column: {
          dataField: 'quantity',
          name: testcase.name,
        },
        data: <any>{
          measureType: testcase.measureType,
          quantity: testcase.quantity,
        },
      };

      const result = component.getCellText(cellData);

      expect(result).toEqual(testcase.quantity);
    });
  });

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Length
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Count
    },
  ].forEach((testcase) => {
    it('getCountOrLength should return the quantity null when the column name is not equal with measure type', () => {
      const cellData = {
        column: {
          dataField: 'quantity',
          name: testcase.name,
        },
        data: <any>{
          measureType: testcase.measureType
        },
      };

      const result = component.getCellText(cellData);

      expect(result).toBeNull();
    });
  });

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Count,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Length,
    },
  ].forEach((testcase) => {
    it('should display annotation icon when the showAnnotation returns true', () => {
      const cellData = {
        column: {
          dataField: 'quantity',
          name: testcase.name,
        },
        data: <any>{
          measureType: testcase.measureType,
        },
      };

      const result = component.showAnnotation(cellData);

      expect(result).toBeTruthy();
    });
  });

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Length,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Count,
    },
  ].forEach((testcase) => {
    it('should not display annotation icon when the showAnnotation returns false', () => {
      const cellData = {
        column: {
          dataField: 'quantity',
          name: testcase.name,
        },
        data: <any>{
          measureType: testcase.measureType,
        },
      };

      const result = component.showAnnotation(cellData);

      expect(result).toBeFalsy();
    });
  });
});
