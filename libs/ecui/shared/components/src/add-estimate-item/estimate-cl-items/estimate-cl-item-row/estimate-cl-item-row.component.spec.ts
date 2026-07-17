import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, SimpleChange } from '@angular/core';
import { BrowserListItem, CostDto, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateClItemRowComponent } from './estimate-cl-item-row.component';

describe('EstimateClItemRowComponent', () => {
  let component: EstimateClItemRowComponent;
  let fixture: ComponentFixture<EstimateClItemRowComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [EstimateClItemRowComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateClItemRowComponent);
    component = fixture.componentInstance;
    component.itemOrAssembly = new AddEstimateTakeoffItem();
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setData', () => {
    it('should populate icon names with matched and empty icons when item data has matching cost types', () => {
      const costTypes = CostTypeTemplates.getTemplates();
      costTypes.forEach(ct => ct.code = ct.name);
      const costTypeCodeToIcons: { [code: string]: string } = {};
      costTypes.forEach(ct => costTypeCodeToIcons[ct.code] = ct.iconName);
      component.costTypeCodeToIcons = costTypeCodeToIcons;
      // First icon in use matches costTypes[0], second icon in use does NOT match (costTypes[2] not in item)
      component.costTypeIconsInUse = [ costTypes[0].iconName, costTypes[2].iconName ];

      const itemDto = new ItemDto();
      const costDto = new CostDto();
      costDto.code = costTypes[0].code;
      const costDto1 = new CostDto();
      costDto1.code = costTypes[1].code;
      itemDto.costs = { [costTypes[0].code]: costDto, [costTypes[1].code]: costDto1 };
      const bli = BrowserListItem.createFromItemDto(itemDto, '');
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(bli);

      component.setData = addEstimateTakeoffItem;

      expect(component.iconNames.length).toBe(2);
      expect(component.iconNames[0]).toBe(costTypes[0].iconName);
      expect(component.iconNames[1]).toBe('');
    });

    it('should populate icon names with empty strings when cost type mapping is empty', () => {
      const costTypes = CostTypeTemplates.getTemplates();
      costTypes.forEach(ct => ct.code = ct.name);
      component.costTypeCodeToIcons = {};
      component.costTypeIconsInUse = [ costTypes[0].iconName, costTypes[1].iconName ];

      const itemDto = new ItemDto();
      const costDto = new CostDto();
      costDto.code = costTypes[0].code;
      const costDto1 = new CostDto();
      costDto1.code = costTypes[1].code;
      itemDto.costs = { [costTypes[0].code]: costDto, [costTypes[1].code]: costDto1 };
      const bli = BrowserListItem.createFromItemDto(itemDto, '');
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(bli);

      component.setData = addEstimateTakeoffItem;

      expect(component.iconNames.length).toBe(2);
      expect(component.iconNames[0]).toBe('');
      expect(component.iconNames[1]).toBe('');
    });

    it('should clear icon names when item data is set to undefined', () => {
      component.costTypeIconsInUse = [];
      component.costTypeCodeToIcons = {};

      component.setData = undefined;

      expect(component.iconNames.length).toBe(0);
    });
  });
  

  describe('onClick', () => {
    it('should onClick', () => {
      const spy = jest.spyOn(component.itemClicked, "emit");
    
      component.disabled = true;
      component.onClick({} as PointerEvent);
      expect(spy).not.toHaveBeenCalled();

      component.disabled = false;
      component.onClick({} as PointerEvent);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onDblClick', () => {
    it('should onDblClick', () => {
      const spy = jest.spyOn(component.itemDblClicked, "emit");
    
      component.disabled = true;
      component.onDblClick();
      expect(spy).not.toHaveBeenCalled();

      component.disabled = false;
      component.onDblClick();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {  
    it('should onKeyDown', () => {
      const spy = jest.spyOn(component.itemKeyDown, "emit");
      
      component.disabled = true;
      component.onKeyDown({} as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();

      component.disabled = false;
      component.onKeyDown({} as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {  
    it('should onKeyPress', () => {
      const event = { preventDefault: () => {}, stopPropagation: () => {}} as KeyboardEvent;

      jest.spyOn(event, "preventDefault");
      component.onKeyPress(event);
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });

  describe('getCostTypeIcons', () => {  
    it('should getCostTypeIcons',()=>{
      let costTypes = CostTypeTemplates.getTemplates();
      component.iconNames= [];
      component.costTypeCodeToIcons = {};
      costTypes.forEach(ct => ct.code = ct.name);
      costTypes.forEach(ct => component.costTypeCodeToIcons[ct.code] = ct.iconName);

      component.costTypeIconsInUse = [ costTypes[0].iconName, costTypes[0].iconName ];

      const itemDto = new ItemDto();
      const costDto = new CostDto();
      costDto.code = costTypes[0].code;
      const costDto1 = new CostDto();
      costDto1.code = costTypes[1].code;
      itemDto.costs = { [costTypes[0].code]: costDto, [costTypes[1].code]: costDto1};
      const bli = BrowserListItem.createFromItemDto(itemDto, "");
      component.setData = bli;
      
      component.costTypeCodeToIcons = {};
      component.setData = bli;

      expect(component.iconNames.length).toBe(2);

      component.iconNames= [];
      component.setData = undefined;
      expect(component.iconNames.length).toBe(0);
    });
  });

  describe('ngOnChanges', () => {
    it('should update defaultTabIndex when "disabled" gets changed to true', () => {
      component.defaultTabIndex = '0';
      component.disabled = true;
      const changes = { disabled: new SimpleChange(!component.disabled, component.disabled, false)};
      component.ngOnChanges(changes);
      expect(component.defaultTabIndex).toBe('-1');
    });  

    it('should update defaultTabIndex when "disabled" gets changed to false', () => {
      component.defaultTabIndex = '-1';
      component.disabled = false;
      const changes = { disabled: new SimpleChange(!component.disabled, component.disabled, false)};
      component.ngOnChanges(changes);
      expect(component.defaultTabIndex).toBe('0');
    }); 

    it('should not update defaultTabIndex when something other thab "disabled" gets changed', () => {
      component.defaultTabIndex = '0';
      component.disabled = true;
      const changes = { not_disabled: new SimpleChange(!component.disabled, component.disabled, false)};
      component.ngOnChanges(changes);
      expect(component.defaultTabIndex).toBe('0');
    });  
  });    
});
