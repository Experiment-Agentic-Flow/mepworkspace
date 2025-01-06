import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxSelectBoxModule, DxTemplateDirective } from 'devextreme-angular';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { ItemTypeCellTemplateComponent } from './item-type-cell-template.component';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('ItemTypeCellTemplateComponent', () => {
  let component: ItemTypeCellTemplateComponent;
  let fixture: ComponentFixture<ItemTypeCellTemplateComponent>;
  let dialogService: MepDialogService;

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
    dialogService = MockService(MepDialogService);
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        MockModule(DxSelectBoxModule)
      ],
      declarations: [ItemTypeCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [
        { provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade },
        { provide: MepDialogService, useValue: dialogService },
      ],
      schemas: [NO_ERRORS_SCHEMA]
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

    jest.spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').mockReturnValue(cellLookupData);

    const result = component.getLookupDataSource(rowData);

    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
    expect(result).toEqual(cellLookupData);
  });

  it('should handle itemTypeChanged correctly when dialog response is true', () => {
    createComponent();
    const cell = { value: ['window'], setValue: jest.fn(), component: { saveEditData: jest.fn(), cancelEditData: jest.fn() } };
    const event = { value: QuantityTakeoffItemType.other };
    let dialogOptions = {
      isCloseDisabled: false,
      title: 'quantityTakeoffFeature.changeItemType.title',
      message: 'quantityTakeoffFeature.changeItemType.message',
      primaryButtonText: 'quantityTakeoffFeature.changeItemType.confirm',
      secondaryButtonText: 'quantityTakeoffFeature.cancel',
      dialogHeight: 'auto',
      dialogMinHeight: '120px',
      dialogWidth: '316px',
      useInnerHTML: true,
    };

    const dialogServiceSpy = jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
    const setUpdatedItemTypeSpy = jest.spyOn(takeoffManagerFacade, 'setUpdatedItemType');

    component.itemTypeChanged(cell, event);

    expect(dialogServiceSpy).toHaveBeenCalledWith(dialogOptions);
    expect(cell.setValue).toHaveBeenCalledWith(QuantityTakeoffItemType.other);
    expect(cell.component.saveEditData).toHaveBeenCalled();
    expect(setUpdatedItemTypeSpy).toHaveBeenCalledWith(QuantityTakeoffItemType.other);
    expect(cell.component.cancelEditData).not.toHaveBeenCalled();
  });

  it('should handle itemTypeChanged correctly when dialog response is false', () => {
    createComponent();
    const cell = { value: ['window'], setValue: jest.fn(), component: { saveEditData: jest.fn(), cancelEditData: jest.fn() } };
    const event = { value: QuantityTakeoffItemType.other };
    let dialogOptions = {
      isCloseDisabled: false,
      title: 'quantityTakeoffFeature.changeItemType.title',
      message: 'quantityTakeoffFeature.changeItemType.message',
      primaryButtonText: 'quantityTakeoffFeature.changeItemType.confirm',
      secondaryButtonText: 'quantityTakeoffFeature.cancel',
      dialogHeight: 'auto',
      dialogMinHeight: '120px',
      dialogWidth: '316px',
      useInnerHTML: true,
    };

    const dialogServiceSpy = jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
    const setUpdatedItemTypeSpy = jest.spyOn(takeoffManagerFacade, 'setUpdatedItemType');
    cell.setValue.mockClear();
    setUpdatedItemTypeSpy.mockClear();

    component.itemTypeChanged(cell, event);

    expect(dialogServiceSpy).toHaveBeenCalledWith(dialogOptions);
    expect(cell.setValue).not.toHaveBeenCalled();
    expect(cell.component.saveEditData).not.toHaveBeenCalled();
    expect(setUpdatedItemTypeSpy).not.toHaveBeenCalled();
    expect(cell.component.cancelEditData).toHaveBeenCalled();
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
