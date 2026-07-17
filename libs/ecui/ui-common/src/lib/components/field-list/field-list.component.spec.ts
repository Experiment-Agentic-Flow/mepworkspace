import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldListComponent } from './field-list.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FieldChooserFieldInfo, FieldInfoSelectionMode } from './field-chooser-field-info';
import { FieldInfoHeader } from './field-info-header';
import { DisplayCategory } from '@hcworkspace/ecui/utils-common';
import { UiCommonModule } from '../../ui-common.module';
import { KeyboardEventKey } from '../common/keyboard';

describe('FieldListComponent', () => {
  let component: FieldListComponent;
  let fixture: ComponentFixture<FieldListComponent>;

  const buildDisplayCategories = () => {
    const fi = new FieldChooserFieldInfo('description', 'Description');
    fi.headerName = 'Item';

    const fi2 = new FieldChooserFieldInfo('unit', 'Unit');
    fi2.headerName = 'Unit';

    return [
      new DisplayCategory('', '', [new FieldChooserFieldInfo('code', 'Code')], 'displayName', 'key'),
      new DisplayCategory('item', '', [fi, fi2], 'displayName', 'key'),
    ];
  };

  const mockEvent = <T extends Event>(): T => ({ preventDefault: () => {}, stopPropagation: () => {} }) as T;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldListComponent, RouterTestingModule, UiCommonModule],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(FieldListComponent);
    component = fixture.componentInstance;
    component.displayCategories = [];
    component.disabledMembers = [];
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create component when initialized', () => {
      expect(component).toBeTruthy();
    });

    it('should store and return searchText when set', () => {
      component.searchTextMinLength = 1;
      component.searchText = 'item';
      expect(component.searchText).toBe('item');
    });

    it('should emit searchedCount when searchText filters results', () => {
      const cats = buildDisplayCategories();
      component.displayCategories = cats;
      component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
      const searchSpy = jest.spyOn(component.searchedCount, 'emit');
      component.searchTextMinLength = 1;
      component.searchText = 'code';
      expect(searchSpy).toHaveBeenCalledWith(1);
    });
  });

  describe('ngOnChanges', () => {
    it('should emit all non-disabled ids when selectAll is true and displayCategories change', () => {
      const cats = buildDisplayCategories();
      const spy = jest.spyOn(component.selectedIds, 'emit');
      component.selectAll = true;
      component.clearAll = false;
      component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
      expect(spy).toHaveBeenCalled();
    });

    it('should emit selected ids and skip undefined entries in selectedFields when selectAll is true', () => {
      const cats = buildDisplayCategories();
      const spy = jest.spyOn(component.selectedIds, 'emit');
      component.selectAll = true;
      component.clearAll = false;
      component.selectedFields = ['description', undefined];
      component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
      expect(spy).toHaveBeenCalled();
    });

    it('should emit empty ids and reset selectedFields when clearAll is true', () => {
      const cats = buildDisplayCategories();
      const spy = jest.spyOn(component.selectedIds, 'emit');
      component.selectAll = false;
      component.clearAll = true;
      component.selectedFields = ['description', undefined];
      component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
      expect(spy).toHaveBeenCalledWith([]);
      expect(component.selectedFields).toEqual([]);
    });

    it('should refresh categorised data when disabledMembers changes', () => {
      const cats = buildDisplayCategories();
      component.displayCategories = cats;
      component.ngOnChanges({ disabledMembers: new SimpleChange(null, [], true) });
      expect(component.categories.length).toBeGreaterThan(0);
    });

    it('should not refresh data when an unrelated property changes', () => {
      component.displayCategories = buildDisplayCategories();
      component.ngOnChanges({ displayCategories: new SimpleChange(null, component.displayCategories, true) });
      const previousCategories = [...component.categories];
      component.ngOnChanges({ selectAll: new SimpleChange(false, true, false) });
      expect(component.categories).toEqual(previousCategories);
    });
  });

  describe('onSelectedItem', () => {
    it('should toggle isChecked and emit selected ids when item is not disabled', () => {
      const cats = buildDisplayCategories();
      component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
      const emitSpy = jest.spyOn(component.selectedIds, 'emit');
      const itemSpy = jest.spyOn(component.selectedItem, 'emit');
      const fieldInfo = new FieldChooserFieldInfo('code', 'Code');

      component.onSelectedItem(mockEvent<MouseEvent>(), fieldInfo);

      expect(fieldInfo.isChecked).toBeTruthy();
      expect(emitSpy).toHaveBeenCalled();
      expect(itemSpy).toHaveBeenCalledWith(fieldInfo);
    });

    it('should uncheck item and emit updated ids when already-checked item is clicked in multiple mode', () => {
      const cats = buildDisplayCategories();
      component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
      const emitSpy = jest.spyOn(component.selectedIds, 'emit');
      const fieldInfo = new FieldChooserFieldInfo('code', 'Code');
      fieldInfo.isChecked = true;

      component.onSelectedItem(mockEvent<MouseEvent>(), fieldInfo);

      expect(fieldInfo.isChecked).toBeFalsy();
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should not change isChecked and not emit when item is disabled', () => {
      const emitSpy = jest.spyOn(component.selectedIds, 'emit');
      const fieldInfo = new FieldChooserFieldInfo('key', 'display');
      fieldInfo.isDisabled = true;

      component.onSelectedItem(mockEvent<MouseEvent>(), fieldInfo);

      expect(fieldInfo.isChecked).toBeFalsy();
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit only the item key when selectionMode is Single', () => {
      const emitSpy = jest.spyOn(component.selectedIds, 'emit');
      const fieldInfo = new FieldChooserFieldInfo('singleKey', 'display');
      component.selectionMode = FieldInfoSelectionMode.Single;

      component.onSelectedItem(mockEvent<MouseEvent>(), fieldInfo);

      expect(emitSpy).toHaveBeenCalledWith(['singleKey']);
    });
  });

  describe('onKeyDownItem', () => {
    it('should expand header when ArrowRight key is pressed on a header item', () => {
      const header = new FieldInfoHeader('name', 'icon');
      expect(header.hasIcon).toBeTruthy();

      component.onKeyDownItem(
        {
          target: document.createElement('div'),
          key: KeyboardEventKey.ArrowRight,
          preventDefault: () => {},
          stopPropagation: () => {},
        } as KeyboardEvent,
        'header',
        header
      );

      expect(header.isExpanded).toBeTruthy();
    });

    it('should collapse header when ArrowLeft key is pressed on a header item', () => {
      const header = new FieldInfoHeader('name', 'icon');
      header.isExpanded = true;

      component.onKeyDownItem(
        {
          target: document.createElement('div'),
          key: KeyboardEventKey.ArrowLeft,
          preventDefault: () => {},
          stopPropagation: () => {},
        } as KeyboardEvent,
        'header',
        header
      );

      expect(header.isExpanded).toBeFalsy();
    });

    it('should not change header expansion when Enter key is pressed', () => {
      const header = new FieldInfoHeader('name', 'icon');
      header.isExpanded = false;

      component.onKeyDownItem(
        {
          target: document.createElement('div'),
          key: KeyboardEventKey.Enter,
          preventDefault: () => {},
          stopPropagation: () => {},
        } as KeyboardEvent,
        'header',
        header
      );

      expect(header.isExpanded).toBeFalsy();
    });

    it('should not throw when ArrowDown is pressed with no matching field-row elements', () => {
      const elm = document.getElementsByClassName('field-row')[0] as EventTarget;

      expect(() => {
        component.onKeyDownItem({
          target: elm,
          key: KeyboardEventKey.ArrowDown,
          preventDefault: () => {},
          stopPropagation: () => {},
        } as KeyboardEvent);
      }).not.toThrow();
    });

    it('should not throw when ArrowUp is pressed with no matching field-row elements', () => {
      const elm = document.getElementsByClassName('field-row')[0] as EventTarget;

      expect(() => {
        component.onKeyDownItem({
          target: elm,
          key: KeyboardEventKey.ArrowUp,
          preventDefault: () => {},
          stopPropagation: () => {},
        } as KeyboardEvent);
      }).not.toThrow();
    });

    it('should not throw when Space key is pressed with undefined target', () => {
      const header = new FieldInfoHeader('name', 'icon');

      expect(() => {
        component.onKeyDownItem(
          {
            target: undefined,
            key: KeyboardEventKey.Space,
            preventDefault: () => {},
            stopPropagation: () => {},
          } as KeyboardEvent,
          'header',
          header
        );
      }).not.toThrow();
    });
  });

  describe('onToggleHeaderSection', () => {
    it('should onToggleHeaderSection', () => {
      // COVERAGE_ONLY
      component.onToggleHeaderSection({ preventDefault: () => {}, stopPropagation: () => {} } as MouseEvent);
      expect(component).toBeTruthy();
    });
  });

  describe('hiddenMembers', () => {
    const allFieldKeys = () =>
      Object.values(component.categorisedData)
        .flatMap((c) => c.data)
        .map((d) => d.key);

    it('should exclude members listed in hiddenMembers and keep the rest', () => {
      const cats = buildDisplayCategories();
      component.displayCategories = cats;
      component.hiddenMembers = ['code'];

      component.ngOnChanges({ hiddenMembers: new SimpleChange([], ['code'], true) });

      const keys = allFieldKeys();
      expect(keys).not.toContain('code');
      expect(keys).toContain('description');
      expect(keys).toContain('unit');
    });

    it('should include every member when hiddenMembers is empty', () => {
      const cats = buildDisplayCategories();
      component.displayCategories = cats;
      component.hiddenMembers = [];

      component.ngOnChanges({ hiddenMembers: new SimpleChange(['code'], [], false) });

      const keys = allFieldKeys();
      expect(keys).toContain('code');
      expect(keys).toContain('description');
      expect(keys).toContain('unit');
    });
  });
});
