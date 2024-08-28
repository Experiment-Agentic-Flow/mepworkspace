import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReplaceSizeHeaderCellTemplateComponent } from './replace-size-header-cell-template.component';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

describe('ReplaceSizeHeaderCellTemplateComponent', () => {
  let component: ReplaceSizeHeaderCellTemplateComponent;
  let fixture: ComponentFixture<ReplaceSizeHeaderCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReplaceSizeHeaderCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [ReplaceSizeHeaderCellTemplateComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplaceSizeHeaderCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [
    {
      selectedItemData: null,
      expectedResult: false,
    },
    {
      selectedItemData: { id: '1', sizes: null },
      expectedResult: false,
    },
    {
      selectedItemData: { id: '1', sizes: ['2'] },
      expectedResult: false,
    },
    {
      selectedItemData: { id: '1', sizes: ['2', '3'], catalog: Catalog.Custom },
      expectedResult: false,
    },
    {
      selectedItemData: { id: '1', sizes: ['2', '3'], catalog: Catalog.Topaz },
      expectedResult: true,
    },
  ].forEach((testCase) => {
    it('checkIsRequiredField() should return true if selectedItem has multiple sizes and is not a Custom item and false otherwise', () => {
      const fixture = TestBed.createComponent(ReplaceSizeHeaderCellTemplateComponent);
      const component = fixture.componentInstance;
      const cell = { column: { dataField: 'sizeString' } };
      const cellLookupData = testCase.selectedItemData;

      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      const result = component.checkIsRequiredField(cell);
      expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalledWith(cell);
      expect(result).toEqual(testCase.expectedResult);
    });
  });
});
