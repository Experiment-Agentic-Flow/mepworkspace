import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { SummaryWbsGroupingTemplateComponent } from './summary-wbs-grouping-template.component';

describe('SummaryWbsGroupingTemplateComponent', () => {
  let component: SummaryWbsGroupingTemplateComponent;
  let fixture: ComponentFixture<SummaryWbsGroupingTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockModule(DxTemplateModule)],
      declarations: [SummaryWbsGroupingTemplateComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SummaryWbsGroupingTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getTreeName() should return displayValue of the groupingInfo', () => {
    const groupingInfo = {
      displayValue: 'Phase 1',
    };
    expect(component.getTreeName(groupingInfo)).toEqual(groupingInfo.displayValue);
  });

  it('getTreeColor() should return the color from cellLookupData', () => {
    const fixture = TestBed.createComponent(SummaryWbsGroupingTemplateComponent);
    const component = fixture.componentInstance;
    const rowData = { column: { dataField: 'workBreakdown3' }, displayValue: 'Phase 3' };
    const cellLookupData = { color: '#FFBE00' };

    spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

    const result = component.getTreeColor(rowData);
    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
    expect(result).toEqual(cellLookupData.color);
  });

  [
    { color: '#FFBE00', displayValue: undefined },
    { color: undefined, displayValue: 'Phase 3' },
  ].forEach((testCase) =>
    it('getTreeColor() should not return the color when color or rowData dispayValue is undefined', () => {
      const fixture = TestBed.createComponent(SummaryWbsGroupingTemplateComponent);
      const component = fixture.componentInstance;
      const rowData = { column: { dataField: 'workBreakdown3' }, displayValue: testCase.displayValue };
      const cellLookupData = { color: testCase.color };

      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      const result = component.getTreeColor(rowData);
      expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
      expect(result).toEqual(undefined);
    })
  );
});
