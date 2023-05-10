import { TestBed, waitForAsync } from '@angular/core/testing';

import { ItemTypeCellTemplateComponent } from './item-type-cell-template.component';
import { MockDirective } from 'ng-mocks';
import { DxTemplateDirective } from 'devextreme-angular';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';

describe('ItemTypeCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ItemTypeCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ItemTypeCellTemplateComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  it('getLookupDataSource() should return item type lookup data source', () => {
    const fixture = TestBed.createComponent(ItemTypeCellTemplateComponent);
    const component = fixture.componentInstance;
    const rowData = { column: { dataField: 'itemType' }, data: { key: '1234' } };
    const cellLookupData = [{ id: '1234', name: 'Manual' }];

    spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

    const result = component.getLookupDataSource(rowData);

    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
    expect(result).toEqual(cellLookupData);
  });
});
