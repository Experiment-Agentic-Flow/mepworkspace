import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, ArchitecturalItemTypes } from '@hcworkspace/livecount/quantity-takeoff/model';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxSelectBoxComponent, DxTemplateDirective } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ItemTypeCellTemplateComponent } from './item-type-cell-template.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('ItemTypeCellTemplateComponent', () => {
  let component: ItemTypeCellTemplateComponent;
  let fixture: ComponentFixture<ItemTypeCellTemplateComponent>;

  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    selectedRowItem$: of({
      id: '1',
      itemDescription: 'item',
      itemType: ArchitecturalItemTypes.objectType,
      origin: OriginType.manual,
      estimateId: '1',
    }),
  });

  beforeEach(async () => {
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
      ],
      declarations: [
        ItemTypeCellTemplateComponent,
        MockDirective(DxTemplateDirective),
        MockComponent(DxSelectBoxComponent),
      ],
      providers: [
        { provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade },
        provideZoneChangeDetection(),
      ],
      schemas: [NO_ERRORS_SCHEMA],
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

  it('should handle itemTypeChanged correctly', () => {
    createComponent();
    const cell = { setValue: jest.fn() };
    const event = { value: ArchitecturalItemTypes.objectType };

    component.itemTypeChanged(cell, event);

    expect(cell.setValue).toHaveBeenCalledWith(ArchitecturalItemTypes.objectType);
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
