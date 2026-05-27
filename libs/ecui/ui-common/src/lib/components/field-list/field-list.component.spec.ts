import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldListComponent } from './field-list.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FieldChooserFieldInfo } from './field-chooser-field-info';
import { FieldInfoHeader } from './field-info-header';
import { DisplayCategory } from "@hcworkspace/ecui/utils-common";
import { UiCommonModule } from '../../ui-common.module';
import { KeyboardEventKey } from '../common/keyboard';

describe('FieldListComponent', () => {
  let component: FieldListComponent;
  let fixture: ComponentFixture<FieldListComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        FieldListComponent,
        RouterTestingModule,
        UiCommonModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FieldListComponent);
    component = fixture.componentInstance;

    component.displayCategories = [];
    component.disabledMembers = [];

    let fi = new FieldChooserFieldInfo('description', 'Description');
    fi.headerName = 'Item';

    let fi2 = new FieldChooserFieldInfo('unit', 'Unit');
    fi2.headerName = 'Unit';

    const cats = [
      new DisplayCategory('', '', [new FieldChooserFieldInfo('code', 'Code')]),
      new DisplayCategory('item', '', [fi, fi2])
    ];

    component.displayCategories = cats;
    component.selectAll = true;
    component.clearAll = false;
    const spy = jest.spyOn(component.selectedIds, 'emit');
    component.selectedFields = ['a']
    component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

    component.selectedFields = ['a',undefined]
    component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

    component.selectAll = false;
    component.clearAll = true;
    component.selectedFields = ['a', undefined]
    component.ngOnChanges({ displayCategories: new SimpleChange(null, cats, true) });
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  describe('component creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      component.searchTextMinLength = 1;
      component.searchText = 'i';
      expect(component.searchText).toBeDefined();
    });
  });

  describe('onSelectedItem', () => {
    it('should select item', () => {
      let fieldInfo = new FieldChooserFieldInfo('key', 'display');
      component.onSelectedItem({ preventDefault: () => { }, stopPropagation: () => { } } as MouseEvent, fieldInfo);
      expect(fieldInfo.isChecked).toBeTruthy();
      component.selectionMode = 0;
      component.onSelectedItem({ preventDefault: () => { }, stopPropagation: () => { } } as MouseEvent, fieldInfo);
      fieldInfo.isDisabled = true;
      component.onSelectedItem({ preventDefault: () => { }, stopPropagation: () => { } } as MouseEvent, fieldInfo);
      expect(fieldInfo.isChecked).toBeTruthy();
    });
  });

  describe('onKeyDownItem', () => {
    it('should handle keydown', () => {
      const header = new FieldInfoHeader('name', 'icon');
      expect(header.hasIcon).toBeTruthy();

      const elms = document.getElementsByClassName('field-row');
      const elm = elms[0] as EventTarget;

      component.onKeyDownItem({ target: elm, key: KeyboardEventKey.ArrowRight, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, 'header', header);
      expect(header.isExpanded).toBeTruthy();

      component.onKeyDownItem({ target: elm, key: KeyboardEventKey.ArrowLeft, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, 'header', header);
      expect(header.isExpanded).toBeFalsy();

      component.onKeyDownItem({ target: elm, key: KeyboardEventKey.ArrowDown, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
      component.onKeyDownItem({ target: elm, key: KeyboardEventKey.ArrowUp, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
      component.onKeyDownItem({ target: elm, key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, 'header', header);
      component.onKeyDownItem({ target: undefined, key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, 'header', header);
    });
  });

  describe('onToggleHeaderSection', () => {
    it('should onToggleHeaderSection', () => { // COVERAGE_ONLY
      component.onToggleHeaderSection({ preventDefault: () => { }, stopPropagation: () => { } } as MouseEvent);
      expect(component).toBeTruthy();
    });
  });

});
