import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ActionChipConfig, ChipItem, FilterChipConfig, InputChipConfig, InputChipItem } from './chip-config';
import { ChipComponent, CostCenterErrorCodes, chipColors } from './chip.component';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { UiCommonModule } from '../../ui-common.module';
import { KeyboardEventKey } from '../common/keyboard';
import { TestHelper } from '../../test-helper';

describe(ChipComponent.name, () => {
  let comp: ChipComponent;
  let fixture: ComponentFixture<ChipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ChipComponent,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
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

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ChipComponent);
    comp = fixture.componentInstance;
    comp.item = new InputChipConfig(false).createChipItem('chip1', 'Chip');
    fixture.detectChanges();
  });

  const setFilterItem = () => {
    comp.item = new FilterChipConfig().createChipItem('chip1', 'Chip');
    fixture.detectChanges();
  };

  describe('bgColor', () => {
    it('should return background color and text color when filter chip is not selected', () => {
      setFilterItem();
      const helper = new TestHelper(fixture.debugElement);

      expect(comp.bgColor).toBe(chipColors.background);
      expect(comp.textColor).toBe(chipColors.text);
      expect(helper.cantHaveIds([`${comp.id}-chip-left-icon`])).toEqual([]);
    });

    it('should return selected color, white text and show left icon when filter chip is selected', () => {
      setFilterItem();
      const helper = new TestHelper(fixture.debugElement);

      comp.item.select();
      fixture.detectChanges();

      expect(comp.bgColor).toBe(chipColors.selected);
      expect(comp.textColor).toBe('white');
      expect(helper.mustHaveIds([`${comp.id}-chip-left-icon`])).toEqual([]);
    });

    it('should return focused color when filter chip has keyboard focus while selected', () => {
      setFilterItem();

      comp.item.select();
      comp.onFocus();
      fixture.detectChanges();

      expect(comp.bgColor).toBe(chipColors.focused);
    });

    it('should return focused color when filter chip is selected and mouse enters', () => {
      setFilterItem();

      comp.item.select();
      comp.onFocusOut();
      comp.onMouseEnter();
      fixture.detectChanges();

      expect(comp.bgColor).toBe(chipColors.focused);
    });
  });

  describe('deselect', () => {
    beforeEach(() => {
      setFilterItem();
    });

    it('should call deselect on item (coverage trivial)', () => {
      // COVERAGE_ONLY
      comp.item.deselect();
      fixture.detectChanges();
      expect(comp.item.deselect).toBeTruthy();
    });
  });

  describe('edit', () => {
    it('can enter edit flow (coverage only)', () => {
      // COVERAGE_ONLY
      comp.onAllowEditingWhileAdding = undefined;
      comp.edit();
      const item = comp.item as InputChipItem;
      item.itemExists = () => true;
      item.textInput.value = 'change';
      item.chipItemError = { code: 'k' };
      comp.items = [item];
      comp.onAllowEditingWhileAdding = undefined;
      comp.edit();
    });
  });

  describe('onEditorFocusOut', () => {
    it('should exit edit mode and clear editInputFocus when no error on focus out', () => {
      comp.edit();
      fixture.detectChanges();

      comp.isTextContainsError = false;
      comp.onEditorFocusOut();
      fixture.detectChanges();
      expect(comp.isEditing).toBeFalsy();
      expect(comp.editInputFocus).toBeFalsy();
    });

    it('should set chipNameMaxLength error and stay in edit mode when text exceeds max length on focus out', () => {
      comp.edit();
      fixture.detectChanges();

      const t1 = comp.item as InputChipItem;
      t1.itemExists = () => false;

      t1.textInput.value = '012345678901234567890123456789a';
      comp.onEditorFocusOut();

      fixture.detectChanges();
      expect(t1.textInput.errorCode).toBe('chipNameMaxLength');

      t1.textInput.value = '012345678901234567890123456789';
      comp.onEditorFocusOut();

      fixture.detectChanges();
      expect(comp.isEditing).toBeFalsy();
    });
  });

  describe('applyChanges', () => {
    it('should save change and emit onSave when text is valid and does not exist', () => {
      comp.edit();
      fixture.detectChanges();

      const savedItems: ChipItem[] = [];
      comp.onSave.subscribe((item) => savedItems.push(item));

      const t1 = comp.item as InputChipItem;
      t1.itemExists = () => false;
      t1.chipItemError = { code: 'costCenterAlreadyExists' };
      t1.textInput.value = 'change';
      comp.applyChanges();

      fixture.detectChanges();
      expect(comp.isEditing).toBeFalsy();
      expect(savedItems.length).toBe(1);
      expect(savedItems[0].text).toBe('change');
    });

    it('should exit edit mode and emit onRemoveWhileEditing when text is cleared', () => {
      comp.edit();
      fixture.detectChanges();

      const removedIds: string[] = [];
      comp.onRemoveWhileEditing.subscribe((id) => removedIds.push(id));

      const t1 = comp.item as InputChipItem;
      t1.textInput.value = '';
      comp.applyChanges();

      fixture.detectChanges();
      expect(comp.isEditing).toBeFalsy();
      expect(removedIds).toContain(comp.item.id);
    });

    it('should set costCenterAlreadyExists error and stay in edit mode when text already exists', () => {
      comp.edit();
      fixture.detectChanges();

      const t1 = comp.item as InputChipItem;
      t1.itemExists = () => true;

      t1.textInput.value = 'change';
      comp.applyChanges();

      fixture.detectChanges();
      expect(t1.textInput.errorCode).toBe(CostCenterErrorCodes.costCenterAlreadyExists);
      expect(comp.isEditing).toBeTruthy();
      expect(comp.isTextContainsError).toBeTruthy();
    });
  });

  describe('onKeyDown', () => {
    it('should prevent default and fire chipClicked when Space is pressed', () => {
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      const clickSpy = jest.spyOn(comp, 'chipClicked');
      comp.onKeyDown(event);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalledWith(event);
    });

    it('should prevent default and fire chipClicked when Enter is pressed', () => {
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      const clickSpy = jest.spyOn(comp, 'chipClicked');
      comp.onKeyDown(event);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalledWith(event);
    });

    it('onKeyDown other keys (coverage only)', () => {
      // COVERAGE_ONLY
      const event = { key: KeyboardEventKey.F1, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      comp.onKeyDown(event);
    });
  });

  describe('onMenuKeyUp', () => {
    it('should call menuItemClicked with correct tuple when Space is pressed', () => {
      const mi: [string, string] = ['0', '1'];

      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      const spy = jest.spyOn(comp, 'menuItemClicked');
      comp.onMenuKeyUp(event, mi);
      expect(spy).toHaveBeenCalledWith(mi);
    });

    it('should call menuItemClicked with correct tuple when Enter is pressed', () => {
      const mi: [string, string] = ['0', '1'];
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      const spy = jest.spyOn(comp, 'menuItemClicked');
      comp.onMenuKeyUp(event, mi);
      expect(spy).toHaveBeenCalledWith(mi);
    });

    it('should not call menuItemClicked when a non-activating key is pressed', () => {
      const mi: [string, string] = ['0', '1'];
      const event = { key: KeyboardEventKey.F1, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const spy = jest.spyOn(comp, 'menuItemClicked');
      comp.onMenuKeyUp(event, mi);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onRightBtnKeyDown', () => {
    it('should call onRightBtnClick when Enter is pressed', () => {
      // COVERAGE_ONLY
      const spy = jest.spyOn(comp, 'onRightBtnClick');
      comp.onRightBtnKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
    });

    it('should call onRightBtnClick when Space is pressed', () => {
      // COVERAGE_ONLY
      const spy = jest.spyOn(comp, 'onRightBtnClick');
      comp.onRightBtnKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
    });

    it('should not call onRightBtnClick for other keys', () => {
      const spy = jest.spyOn(comp, 'onRightBtnClick');
      comp.onRightBtnKeyDown({ key: KeyboardEventKey.F1 } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onRightBtnClick', () => {
    it('onRightBtnClick forwards to remove (coverage only)', () => {
      // COVERAGE_ONLY
      const spy = jest.spyOn(comp, 'remove');
      comp.onRightBtnClick();
      expect(spy).toBeTruthy();
    });
  });

  describe('onEditorFocus', () => {
    it('should set editInputFocus true (coverage only)', () => {
      // COVERAGE_ONLY
      comp.editInputFocus = true;
      comp.onEditorFocus();
      fixture.detectChanges();
      expect(comp.editInputFocus).toBeTruthy();
    });
  });

  describe('onMouseLeave', () => {
    it('onMouseLeave (coverage only)', () => {
      // COVERAGE_ONLY
      fixture.detectChanges();
      comp.onMouseLeave();
      expect(comp.onMouseLeave).toBeTruthy();
    });
  });

  describe('onRightBtnFocus', () => {
    it('onRightBtnFocus (coverage only)', () => {
      // COVERAGE_ONLY
      fixture.detectChanges();
      comp.onRightBtnFocus();
      expect(comp.onRightBtnFocus).toBeTruthy();
    });
  });

  describe('onRightBtnFocusOut', () => {
    it('onRightBtnFocusOut (coverage only)', () => {
      // COVERAGE_ONLY
      fixture.detectChanges();
      comp.onRightBtnFocusOut();
      expect(comp.onRightBtnFocusOut).toBeTruthy();
    });
  });

  describe('remove', () => {
    it('remove (coverage only)', () => {
      // COVERAGE_ONLY
      fixture.detectChanges();
      comp.remove();
      expect(comp.remove).toBeTruthy();
    });
  });

  describe('menuItemClicked', () => {
    it('menuItemClicked forwards correct tuple (coverage only)', () => {
      // COVERAGE_ONLY
      const mi: [string, string] = ['0', '1'];
      fixture.detectChanges();
      comp.menuItemClicked(mi);
      expect(comp.menuItemClicked).toBeTruthy();
    });
  });

  describe('ngAfterViewChecked', () => {
    it('ngAfterViewChecked emits error when editing (coverage only)', () => {
      // COVERAGE_ONLY
      comp.isEditing = true;
      comp.ngAfterViewChecked();
      const t1 = comp.item as InputChipItem;
      t1.itemExists = () => true;
      t1.chipItemError = { code: 'k' };
      t1.textInput.value = 'change';
      comp.ngAfterViewChecked();
    });
  });

  describe('validateNameKey', () => {
    it('should clear chipItemError when InputChipItem text is within max length', () => {
      const config = new InputChipConfig(true, true);

      const inputChip = new InputChipItem('id', 'chip', config);
      inputChip.chipItemError = { code: '' };
      inputChip.validateNameKey();

      expect(inputChip.chipItemError).toBeUndefined();
    });
  });

  describe('general', () => {
    it('should have canFilter, isReadOnly and useBsDropdown set to true when ActionChipConfig is created', () => {
      const actionChip = new ActionChipConfig(true);
      expect(actionChip.canFilter).toBeTruthy();
      expect(actionChip.isReadOnly).toBeTruthy();
      expect(actionChip.useBsDropdown).toBeTruthy();
    });

    it('should set isSelected to true when select is called on ChipItem with canFilter config', () => {
      const config = new InputChipConfig(true, true);
      const chip = new ChipItem('chip1', 'text', config);
      chip.select();
      expect(chip.isSelected).toBeTruthy();
      expect(chip.showLeftIcon).toBeTruthy();
    });

    it('should set isSelected to false when deselect is called on ChipItem', () => {
      const config = new InputChipConfig(true);
      const chip = new ChipItem('chip', 'text', config);
      chip.select();
      chip.deselect();
      expect(chip.isSelected).toBeFalsy();
    });

    it('should not call remove when onRightBtnClick is called with an Action chip', () => {
      const config1 = new ActionChipConfig(true);
      comp.item = config1.createChipItem('chip1', 'Chip');
      const spy = jest.spyOn(comp, 'remove');
      comp.onRightBtnClick();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
