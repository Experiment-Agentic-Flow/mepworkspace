import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ItemTypeCellTemplateComponent } from './item-type-cell-template.component';

describe('ItemTypeCellTemplateComponent', () => {
  let component: ItemTypeCellTemplateComponent;
  let fixture: ComponentFixture<ItemTypeCellTemplateComponent>;

  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    getUpdatedItemType$: of(QuantityTakeoffItemType.other),
    selectedRowItem$: of({
      id: '1',
      itemDescription: 'item',
      itemType: QuantityTakeoffItemType.other,
      origin: OriginType.manual,
      estimateId: '1',
    }),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ItemTypeCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [{ provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade }],
    }).compileComponents();
  });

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
    const cellLookupData = [{ id: '1234', name: 'Other' }];

    spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

    const result = component.getLookupDataSource(rowData);

    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
    expect(result).toEqual(cellLookupData);
  });

  it('should update state on Item manager itemType Change', () => {
    createComponent();
    const cellInfo: any = { value: ['window'], setValue: () => {} };

    let facadeSpy = spyOn(takeoffManagerFacade, 'itemTypeUpdated');
    component.itemTypeChanged(cellInfo, { value: QuantityTakeoffItemType.other });
    expect(facadeSpy).toHaveBeenCalledWith(QuantityTakeoffItemType.other);
  });

  it('hasAnnotation() should return true if any of the quantities have annotation', () => {
    createComponent();

    const data = { count: { value: 1, annotationId: 'a-1' } };
    const result = component.hasAnnotation(data);
    expect(result).toBeTruthy();
  });

  it('isElement() should return true if the item has parentId', () => {
    createComponent();

    const data = { parentId: '1' };
    const result = component.isElement(data);
    expect(result).toBeTruthy();
  });

  it('isElement() should return false if the item has no parentId', () => {
    createComponent();

    const data = { parentId: null };
    const result = component.isElement(data);
    expect(result).toBeFalsy();
  });
});
