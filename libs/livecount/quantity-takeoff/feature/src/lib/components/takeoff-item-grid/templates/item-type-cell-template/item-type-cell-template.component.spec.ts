import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ItemTypeCellTemplateComponent } from './item-type-cell-template.component';
import { MockDirective, MockService } from 'ng-mocks';
import { DxTemplateDirective } from 'devextreme-angular';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { of } from 'rxjs';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('ItemTypeCellTemplateComponent', () => {
  let component: ItemTypeCellTemplateComponent;
  let fixture: ComponentFixture<ItemTypeCellTemplateComponent>;

  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    getUpdatedItemType$: of(QuantityTakeoffItemType.manual),
    selectedRowItem$: of({ id: '1', itemDescription: 'item', itemType: QuantityTakeoffItemType.manual, estimateId: '1' }),
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ItemTypeCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [{ provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade }],
    }).compileComponents();
  }));

  function createComponent() {
    fixture = TestBed.createComponent(ItemTypeCellTemplateComponent);
    component = fixture.componentInstance;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('getLookupDataSource() should return item type lookup data source', () => {
    createComponent();

    const rowData = { column: { dataField: 'itemType' }, data: { key: '1234' } };
    const itemTypes = [{ id: '1234', name: 'Manual' }];
    const cellLookupData = { itemTypes };

    spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

    const result = component.getLookupDataSource(rowData);

    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
    expect(result).toEqual(itemTypes);
  });

  it('should update state on Item manager itemType Change', () => {
    createComponent();
    const cellInfo: any = { value: ['window'], setValue: () => {} };

    let facadeSpy = spyOn(takeoffManagerFacade, 'itemTypeUpdated');
    component.itemTypeChanged(cellInfo, { value: QuantityTakeoffItemType.manual });
    expect(facadeSpy).toHaveBeenCalledWith(QuantityTakeoffItemType.manual);
  });

  it('isDisabled() should return true if any of the quantities have annotation', () => {
    createComponent();

    const rowData = { data: { count: { value: 1, annotationId: 'a-1' } } } ;
    const result = component.isDisabled(rowData);
    expect(result).toBeTruthy();
  });

  it('isDisabled() should return true if row data is not valid', () => {
    createComponent();

    const rowData = { column: { dataField: 'itemType' }, data: { key: '1234' } };
    const itemTypes = [{ id: '1234', name: 'Manual' }];
    const cellLookupData = { itemTypes, isRowDataValid: false };
    spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

    const result = component.isDisabled(rowData);

    expect(result).toBeTruthy();
  });
});
