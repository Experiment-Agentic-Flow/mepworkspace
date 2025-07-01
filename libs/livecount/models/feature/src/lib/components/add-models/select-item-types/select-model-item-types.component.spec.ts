import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectModelItemTypesComponent } from './select-model-item-types.component';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';

describe('SelectModelItemTypesComponent', () => {
  let component: SelectModelItemTypesComponent;
  let fixture: ComponentFixture<SelectModelItemTypesComponent>;
  let quantityTakeoffService: jest.Mocked<QuantityTakeoffService>;

  const mockItemTypes = [
    { id: 'objectType', name: 'Object' },
    { id: 'slab', name: 'Slab' },
    { id: 'stair', name: 'Stair' },
    { id: 'surface', name: 'Surface' },
  ];

  beforeEach(async () => {
    const quantityTakeoffServiceMock = {
      getItemTypes: jest.fn().mockReturnValue(mockItemTypes),
    };
    await TestBed.configureTestingModule({
      declarations: [SelectModelItemTypesComponent],
      providers: [{ provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock }],
    }).compileComponents();

    quantityTakeoffService = TestBed.inject(QuantityTakeoffService) as jest.Mocked<QuantityTakeoffService>;
    fixture = TestBed.createComponent(SelectModelItemTypesComponent);
    component = fixture.componentInstance;
    jest.spyOn(component.itemTypeSelectionChanged, 'emit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with item types from service', () => {
    expect(component.itemTypes).toEqual(mockItemTypes);
  });
  describe('ngOnInit', () => {
    it('should initialize with all item types selected', () => {
      expect(component.selectedItemTypes).toEqual(mockItemTypes);
      expect(component.allItemTypesSelected).toBe(true);
      expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith(mockItemTypes);
    });
  });

  describe('isItemTypeSelected', () => {
    it('should return true if item type is selected', () => {
      const itemType = mockItemTypes[0];
      component.selectedItemTypes = [itemType];
      expect(component.isItemTypeSelected(itemType)).toBe(true);
    });

    it('should return false if item type is not selected', () => {
      const itemType = mockItemTypes[0];
      component.selectedItemTypes = [];
      expect(component.isItemTypeSelected(itemType)).toBe(false);
    });
  });

  describe('toggleItemTypeSelection', () => {
    it('should add item type when checked', () => {
      const itemType = mockItemTypes[0];
      component.selectedItemTypes = [];
      const event = new Event('change');
      Object.defineProperty(event, 'target', { value: { checked: true } });

      component.toggleItemTypeSelection(itemType, event);

      expect(component.selectedItemTypes).toContain(itemType);
      expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith([itemType]);
    });

    it('should remove item type when unchecked', () => {
      const itemType = mockItemTypes[0];
      component.selectedItemTypes = [itemType];
      const event = new Event('change');
      Object.defineProperty(event, 'target', { value: { checked: false } });

      component.toggleItemTypeSelection(itemType, event);

      expect(component.selectedItemTypes).not.toContain(itemType);
      expect(component.allItemTypesSelected).toBe(false);
      expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith([]);
    });

    it('should not add duplicate item type', () => {
      const itemType = mockItemTypes[0];
      component.selectedItemTypes = [itemType];
      const event = new Event('change');
      Object.defineProperty(event, 'target', { value: { checked: true } });

      component.toggleItemTypeSelection(itemType, event);

      expect(component.selectedItemTypes).toEqual([itemType]);
      expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith([itemType]);
    });
  });

  describe('toggleSelectAll', () => {
    it('should select all item types when checked', () => {
      component.selectedItemTypes = [];
      const event = new Event('change');
      Object.defineProperty(event, 'target', { value: { checked: true } });

      component.toggleSelectAll(event);

      expect(component.allItemTypesSelected).toBe(true);
      expect(component.selectedItemTypes).toEqual(mockItemTypes);
      expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith(mockItemTypes);
    });

    it('should deselect all item types when unchecked', () => {
      component.selectedItemTypes = [...mockItemTypes];
      const event = new Event('change');
      Object.defineProperty(event, 'target', { value: { checked: false } });

      component.toggleSelectAll(event);

      expect(component.allItemTypesSelected).toBe(false);
      expect(component.selectedItemTypes).toEqual([]);
      expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith([]);
    });
  });
});
