import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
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
    it('should populate and clear icon names when item data changes', () => {
      let costTypes = CostTypeTemplates.getTemplates();
      component.iconNames = [];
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
      const bli = BrowserListItem.createFromItemDto(itemDto, '');
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(bli);
      component.setData = addEstimateTakeoffItem;

      component.costTypeCodeToIcons = {};
      component.setData = addEstimateTakeoffItem;

      expect(component.iconNames.length).toBe(2);

      component.iconNames = [];
      component.setData = undefined;
      expect(component.iconNames.length).toBe(0);
    });
  });
});
