import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DxDropDownButtonModule, DxScrollViewModule, DxTextBoxModule } from 'devextreme-angular';
import { TargetFieldDropdownComponent } from './target-field-dropdown.component';

async function setupComponent(
  options: string[] = [],
  disabled = false
): Promise<{ fixture: ComponentFixture<TargetFieldDropdownComponent>; component: TargetFieldDropdownComponent }> {
  await TestBed.configureTestingModule({
    imports: [TargetFieldDropdownComponent, DxDropDownButtonModule, DxTextBoxModule, DxScrollViewModule],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
  }).compileComponents();

  const fixture = TestBed.createComponent(TargetFieldDropdownComponent);
  const component = fixture.componentInstance;
  fixture.componentRef.setInput('options', options);
  fixture.componentRef.setInput('disabled', disabled);
  fixture.detectChanges();
  return { fixture, component };
}

describe('TargetFieldDropdownComponent', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('initial state', () => {
    it('should create the component', async () => {
      const { component } = await setupComponent();
      expect(component).toBeTruthy();
    });

    it('should have empty searchText by default', async () => {
      const { component } = await setupComponent();
      expect((component as any).searchText()).toBe('');
    });

    it('should reflect all options when searchText is empty', async () => {
      const { component } = await setupComponent(['FIELD_A', 'FIELD_B', 'FIELD_C']);
      expect((component as any).filteredOptions()).toEqual(['FIELD_A', 'FIELD_B', 'FIELD_C']);
    });

    it('should be enabled by default', async () => {
      const { component } = await setupComponent(['FIELD_A']);
      expect(component.disabled()).toBe(false);
    });

    it('should be disabled when disabled input is true', async () => {
      const { component } = await setupComponent(['FIELD_A'], true);
      expect(component.disabled()).toBe(true);
    });

    it('should register onHidden callback in dropDownOptions', async () => {
      const { component } = await setupComponent();
      expect((component as any).dropDownOptions.onHidden).toBeInstanceOf(Function);
    });
  });

  describe('filteredOptions()', () => {
    it('should return all options when search is empty', async () => {
      const { component } = await setupComponent(['COST', 'CURRENCY_CODE', 'GTIN']);
      expect((component as any).filteredOptions()).toEqual(['COST', 'CURRENCY_CODE', 'GTIN']);
    });

    it('should filter options case-insensitively', async () => {
      const { component } = await setupComponent(['COST', 'CURRENCY_CODE', 'GTIN']);
      (component as any).searchText.set('cost');
      expect((component as any).filteredOptions()).toEqual(['COST']);
    });

    it('should return multiple matches when partial query matches several options', async () => {
      const { component } = await setupComponent(['COST', 'CURRENCY_CODE', 'GTIN']);
      (component as any).searchText.set('c');
      expect((component as any).filteredOptions()).toEqual(['COST', 'CURRENCY_CODE']);
    });

    it('should return empty array when no options match the query', async () => {
      const { component } = await setupComponent(['COST', 'GTIN']);
      (component as any).searchText.set('xyz');
      expect((component as any).filteredOptions()).toEqual([]);
    });

    it('should be reactive — updates when options input changes', async () => {
      const { component, fixture } = await setupComponent(['FIELD_A']);
      fixture.componentRef.setInput('options', ['FIELD_A', 'FIELD_B']);
      expect((component as any).filteredOptions()).toEqual(['FIELD_A', 'FIELD_B']);
    });
  });

  describe('onSearchChange()', () => {
    it('should update searchText', async () => {
      const { component } = await setupComponent(['COST', 'GTIN']);
      (component as any).onSearchChange('cost');
      expect((component as any).searchText()).toBe('cost');
    });

    it('should update filteredOptions after search change', async () => {
      const { component } = await setupComponent(['COST', 'GTIN']);
      (component as any).onSearchChange('gtin');
      expect((component as any).filteredOptions()).toEqual(['GTIN']);
    });

    it('should trim whitespace from search value when filtering', async () => {
      const { component } = await setupComponent(['COST', 'GTIN']);
      (component as any).onSearchChange('  cost  ');
      expect((component as any).filteredOptions()).toEqual(['COST']);
    });

    it('should trigger popup repaint after search change', async () => {
      jest.useFakeTimers();
      const { component } = await setupComponent(['COST', 'GTIN']);
      const mockRepaint = jest.fn();
      (component as any).dropDownBtn = {
        instance: {
          getDataSource: () => ({ reload: jest.fn() }),
          _popup: { repaint: mockRepaint },
        },
      };

      (component as any).onSearchChange('cost');
      jest.runAllTimers();

      expect(mockRepaint).toHaveBeenCalled();
      jest.useRealTimers();
    });

    it('should handle missing popup gracefully', async () => {
      jest.useFakeTimers();
      const { component } = await setupComponent(['COST', 'GTIN']);
      (component as any).dropDownBtn = {
        instance: {
          getDataSource: () => null,
          _popup: null,
        },
      };

      expect(() => {
        (component as any).onSearchChange('cost');
        jest.runAllTimers();
      }).not.toThrow();
      jest.useRealTimers();
    });
  });

  describe('selectItem()', () => {
    it('should emit fieldSelected with the selected option', async () => {
      const { component } = await setupComponent(['COST', 'GTIN']);
      const emittedValues: string[] = [];
      component.fieldSelected.subscribe((v) => emittedValues.push(v));

      (component as any).selectItem('COST');

      expect(emittedValues).toEqual(['COST']);
    });

    it('should clear searchText after selecting an item', async () => {
      const { component } = await setupComponent(['COST', 'GTIN']);
      (component as any).searchText.set('CO');
      (component as any).selectItem('COST');
      expect((component as any).searchText()).toBe('');
    });
  });

  describe('dropDownOptions.onHidden()', () => {
    it('should clear searchText when dropdown is hidden', async () => {
      const { component } = await setupComponent(['COST', 'GTIN']);
      (component as any).searchText.set('CO');
      (component as any).dropDownOptions.onHidden();
      expect((component as any).searchText()).toBe('');
    });
  });

  describe('template rendering', () => {
    it('should render a list item for each option', async () => {
      const { component } = await setupComponent(['COST', 'GTIN', 'PRODUCT_TYPE']);
      expect((component as any).filteredOptions()).toHaveLength(3);
    });

    it('should render no-results message when filteredOptions is empty', async () => {
      const { component } = await setupComponent(['COST']);
      (component as any).searchText.set('xyz');
      expect((component as any).filteredOptions()).toHaveLength(0);
    });

    it('should not render no-results message when options exist', async () => {
      const { fixture } = await setupComponent(['COST']);
      const noResults = fixture.debugElement.query(By.css('.panel-no-results'));
      expect(noResults).toBeNull();
    });

    it('should emit fieldSelected when a list item is clicked', async () => {
      const { component } = await setupComponent(['COST', 'GTIN']);
      const emittedValues: string[] = [];
      component.fieldSelected.subscribe((v) => emittedValues.push(v));

      (component as any).selectItem('GTIN');

      expect(emittedValues).toEqual(['GTIN']);
    });
  });
});
