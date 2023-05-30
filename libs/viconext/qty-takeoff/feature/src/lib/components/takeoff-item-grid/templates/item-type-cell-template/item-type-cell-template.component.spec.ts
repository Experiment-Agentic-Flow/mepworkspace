import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ItemTypeCellTemplateComponent } from './item-type-cell-template.component';
import { MockDirective, MockService } from 'ng-mocks';
import { DxTemplateDirective } from 'devextreme-angular';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { of } from 'rxjs';

describe('ItemTypeCellTemplateComponent', () => {
  let component: ItemTypeCellTemplateComponent;
  let fixture: ComponentFixture<ItemTypeCellTemplateComponent>;

  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    getUpdatedItemType$: of("manual"),
    selectedRowItem$: of({id: '1', itemDescription: 'item', itemType: 'cable'})
  });
  
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ItemTypeCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [
      { provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade },
      ]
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
    const cellLookupData = [{ id: '1234', name: 'Manual' }];

    spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

    const result = component.getLookupDataSource(rowData);

    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
    expect(result).toEqual(cellLookupData);
  });

  it('should update state on Item manager itemType Change',()=>{
    createComponent();
   
    let facadeSpy = spyOn(takeoffManagerFacade,'itemTypeUpdated');
    component.itemTypeChanged({value: 'cable'});
    expect(facadeSpy).toHaveBeenCalledWith('cable');
  })
});
