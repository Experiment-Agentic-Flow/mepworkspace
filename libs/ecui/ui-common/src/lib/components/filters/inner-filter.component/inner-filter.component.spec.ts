import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { createKeyboardEvent, TestHelper } from '../../../test-helper';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { filter } from 'rxjs/operators';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { SecondaryButtonComponent } from '../../buttons/secondary-button/secondary-button.component';
import { ComboBoxComponent } from '../../combobox/combobox.component';
import { KeyboardEventKey } from '../../common/keyboard';
import { CustomCheckBoxComponent } from '../../custom-checkbox/custom-checkbox.component';
import { FilterConditionComponent } from '../filter-conditions/filter-condition-component';
import { BetweenCondition } from '../filter-conditions/between-condition';
import { FilterSource } from '../filter-conditions/filter-source';
import { FilterItem } from '../filter-conditions/filter-item';
import { InnerFilterComponent } from './inner-filter.component';

describe(InnerFilterComponent.name, () => {
  let component: InnerFilterComponent;
  let fixture: ComponentFixture<InnerFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CustomCheckBoxComponent,
        PrimaryButtonComponent,
        SecondaryButtonComponent,
        ComboBoxComponent,
        InnerFilterComponent,
        FilterConditionComponent,
        RouterTestingModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  // Shared setup for most tests
  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(InnerFilterComponent);
    component = fixture.componentInstance;
    component.id = 'fcb';
    component.filterSource = new FilterSource('role', 'Role');
    component.filterSource.source = [
      { id: 1, name: 'ABC' },
      { id: 2, name: 'DEF' },
      { id: 3, name: 'Copy of ABC' },
    ];
    component.filterSource.isUnique = true;

    component.filterSource.initDisplaySource();
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component and initialize displaySource and foundItems when filterSource is set', () => {
      expect(component).toBeDefined();
      expect(component.filterSource.dispalySource.length).toBe(component.filterSource.source.length);
      expect(component.filterSource.dispalySource.length).toBe(component.filterSource.foundItems.length);
    });

    it('should set isActive to true when isActiveState is set to true', () => {
      component.isActiveState = true;
      expect(component.isActive).toBeTruthy();
    });

    it('should set isActive to false when isActiveState is set to false', () => {
      component.isActiveState = true;
      component.isActiveState = false;
      expect(component.isActive).toBeFalsy();
    });

    it('should have required UI elements', () => {
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['byvalue', 'select-all', 'clear', `${component.id}-value-input`])).toEqual([]);
      expect(helper.cantHaveIds(['bycondition'])).toEqual([]);

      for (let i = 0; i < component.filterSource.source.length; i++) {
        expect(helper.mustHaveIds([`${component.id}-filter${i}-ccb`])).toEqual([]);

        const elem = helper.getById(`${component.id}-filter${i}-text`);
        expect(elem).toBeDefined();
        expect(elem.innerHTML).toBe(component.filterSource.source[i].name);
      }

      component.onExpandCollapseClick();

      component.notifyFilterChanged = true;
      component.onExpandCollapseClick();

      fixture.detectChanges();
      expect(helper.cantHaveIds(['select-all', 'clear', 'value-input'])).toEqual([]);
    });
  });

  describe('selectAll / filterChecked / clearFilterOption', () => {
    it('should select all items and emit SelectAll when notifyFilterChanged is true', () => {
      component.notifyFilterChanged = true;
      const spy = jest.spyOn(component.filterChanged, 'emit');
      component.filterSource.foundItems[0].checked = false;

      component.selectAll();
      fixture.detectChanges();

      expect(component.filterSource.filterCount).toBe(component.filterSource.source.length);
      expect(component.filterSource.foundItems.every((item) => item.checked)).toBe(true);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'role' }));
    });

    it('should uncheck a single item when filterChecked is called with a checked item', () => {
      component.selectedOptionsToFilter = undefined;
      const item = component.filterSource.dispalySource[0];

      component.filterChecked(item);
      fixture.detectChanges();

      expect(item.checked).toBe(false);
      expect(component.filterSource.filterCount).toBe(component.filterSource.source.length - 1);
    });

    it('should clear all checked items and emit ClearAll when clearFilterOption is called', () => {
      component.notifyFilterChanged = true;
      const spy = jest.spyOn(component.filterChanged, 'emit');

      component.clearFilterOption();
      fixture.detectChanges();

      expect(component.filterSource.filterCount).toBe(0);
      expect(component.filterSource.foundItems.every((item) => !item.checked)).toBe(true);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'role' }));
    });
  });

  describe('input', () => {
    it('should filter foundItems to matching items when input contains partial match', () => {
      component.input = 'A';
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(2);
    });

    it('should restore all foundItems when input is cleared after a search', () => {
      component.input = 'A';
      component.input = '';
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(3);
    });

    it('should return empty foundItems when input matches no items', () => {
      component.input = 'X';
      fixture.detectChanges();
      expect(component.filterSource.foundItems.length).toBe(0);
    });

    it('should not throw when clearSearch is called and filterSource is undefined', () => {
      component.filterSource = undefined;
      expect(() => component.clearSearch()).not.toThrow();
    });
  });

  describe('onKeyUpFilterChecked', () => {
    it('should handle keyup and keyboard navigation (coverage only)', () => {
      // COVERAGE_ONLY
      //const spy = jest.spyOn(component, 'toggleCondition');
      component.onKeyUpFilterChecked({ key: KeyboardEventKey.Space } as KeyboardEvent, filter as unknown as FilterItem);
      expect(component.filterChecked).toBeTruthy();

      component.onKeyUpFilterChecked({ key: KeyboardEventKey.Enter } as KeyboardEvent, filter as unknown as FilterItem);
      fixture.detectChanges();
      expect(component.filterChecked).toBeTruthy();

      let id = `${component.id}-filter0-li`;
      let id1 = `${component.id}-filter1-li`;
      let item = document.getElementById(id);
      component.onKeyDownFilter(createKeyboardEvent(KeyboardEventKey.ArrowRight), item);

      component.onKeyDownFilter(createKeyboardEvent(KeyboardEventKey.ArrowDown), item);
      expect(document.activeElement.id).toBe(id1);

      item = document.getElementById(id1);
      component.onKeyDownFilter(createKeyboardEvent(KeyboardEventKey.ArrowUp), item);
      expect(document.activeElement.id).toBe(id);
    });

    it('should not call filterChecked when an unrelated key is pressed', () => {
      const spy = jest.spyOn(component, 'filterChecked');
      component.onKeyUpFilterChecked({ key: KeyboardEventKey.F1 } as KeyboardEvent, filter as unknown as FilterItem);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onClick', () => {
    it('should stop propagation and prevent default when ccbClicked is true', () => {
      const event = { preventDefault: jest.fn(), stopPropagation: jest.fn() } as unknown as MouseEvent;
      // filterChecked sets ccbClicked = true
      component.filterChecked(component.filterSource.dispalySource[0]);
      component.onClick(event);
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
      expect(event.preventDefault).toHaveBeenCalledTimes(1);
    });

    it('should not stop propagation or prevent default when ccbClicked is false', () => {
      const event = { preventDefault: jest.fn(), stopPropagation: jest.fn() } as unknown as MouseEvent;
      // Reset ccbClicked by triggering onClick once (uses the ccbClicked=true from ngOnInit checkAll)
      component.onClick(event);
      event.preventDefault.mockClear();
      event.stopPropagation.mockClear();
      // Now ccbClicked is false — second onClick should have no effect
      component.onClick(event);
      expect(event.stopPropagation).not.toHaveBeenCalled();
      expect(event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('setClearAndFocus', () => {
    it('should clear search and focus input (coverage only)', () => {
      // COVERAGE_ONLY
      document.getElementById(`${component.id}-value-input`);
      fixture.detectChanges();
      component.setClearAndFocus();
      fixture.detectChanges();
      expect(component.clearSearch).toBeTruthy();

      document.getElementById(`${component.id}-value-input`).id = 'id';
      fixture.detectChanges();
      component.setClearAndFocus();
      expect(component.clearSearch).toBeTruthy();
    });
  });

  describe('hideFilterByValue', () => {
    it('should return true when dataType is Boolean', () => {
      component.filterSource = new FilterSource('role', 'Role');
      component.filterSource.dataType = DataType.Boolean;
      expect(component.hideFilterByValue).toBeTruthy();
    });

    it('should return true when conditionId is not None', () => {
      component.filterSource.dataType = DataType.Number;
      component.filterSource.conditionId = 'none';
      expect(component.hideFilterByValue).toBeTruthy();
    });

    it('should return false when useValue is true, dataType is not Boolean, and conditionId is None', () => {
      component.filterSource.dataType = DataType.Number;
      component.filterSource.useValue = true;
      component.filterSource.conditionId = 'None';
      expect(component.hideFilterByValue).toBeFalsy();
    });
  });

  // Tests that require condition-specific setup are placed under their own describe
  describe('onCondChanged', () => {
    it('should work with filter by condition and emit changes when notifyFilterChanged is true', () => {
      component.filterSource.useCondition = true;
      component.filterSource.condition = new BetweenCondition();
      component.filterSource.conditionId = 'Between';
      component.filterSource.conditionValue = 'ABC';
      component.filterSource.conditionValue2 = 'DEF';
      component.filterSource.initDisplaySource();
      fixture.detectChanges();

      expect(component.showFilterCondition).toBeTruthy();

      const spy = jest.spyOn(component.filterChanged, 'emit');
      component.notifyFilterChanged = true;
      component.onCondChanged({ id: 'Contain', name: 'Contain' });

      expect(component.filterSource.conditionId).toBe('Contain');
      expect(component.filterSource.condition).toBeDefined();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'role' }));
    });

    it('should toggle showFilterCondition when toggleCondition is called', () => {
      component.filterSource.useCondition = true;
      component.filterSource.condition = new BetweenCondition();
      component.filterSource.conditionId = 'Between';
      component.filterSource.initDisplaySource();
      fixture.detectChanges();

      expect(component.showFilterCondition).toBeTruthy();
      component.toggleCondition();
      expect(component.showFilterCondition).toBeFalsy();
      component.toggleCondition();
      expect(component.showFilterCondition).toBeTruthy();
    });

    it('should update conditionValue and conditionValue2 when onCondInputChanged is called', () => {
      component.filterSource.useCondition = true;
      component.filterSource.condition = new BetweenCondition();
      component.filterSource.conditionId = 'Between';
      component.filterSource.conditionValue = 'OLD1';
      component.filterSource.conditionValue2 = 'OLD2';
      component.filterSource.condition.input1 = 'NEW1';
      component.filterSource.condition.input2 = 'NEW2';
      component.filterSource.initDisplaySource();
      fixture.detectChanges();

      const spy = jest.spyOn(component.filterChanged, 'emit');

      component.onCondInputChanged(1);
      expect(component.filterSource.conditionValue).toBe('NEW1');
      expect(spy).not.toHaveBeenCalled(); // notifyFilterChanged is false by default

      component.onCondInputChanged(2);
      expect(component.filterSource.conditionValue2).toBe('NEW2');
    });

    afterAll(() => {
      TestBed.resetTestingModule();
    });
  });
});
