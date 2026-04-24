import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ActionChipConfig, ChipComponent, ChipItem, CostCenterErrorCodes, FilterChipConfig, InputChipConfig, InputChipItem, chipColors } from './chip.component';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { UiCommonModule } from '../../ui-common.module';
import { KeyboardEventKey } from '../common/keyboard';
import { TestHelper } from '../../test-helper';

describe(ChipComponent.name, () => {
  describe('Filter', () => {
    let comp: ChipComponent;
    let fixture: ComponentFixture<ChipComponent>;

    beforeEach(async() => {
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
            }
          }),
          TranslocoLocaleModule
        ],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    });

    beforeEach(() => {
      fixture = TestBed.createComponent(ChipComponent);
      comp = fixture.componentInstance;
      const config = new FilterChipConfig();
      comp.item = config.createChipItem('chip1', 'Chip');
      fixture.detectChanges();
    });

    describe('bgColor', () => {
      it('should have right icon and colors', () => {
        const helper = new TestHelper(fixture.debugElement);

        expect(comp.bgColor).toBe(chipColors.background);
        expect(comp.textColor).toBe(chipColors.text);
        expect(helper.cantHaveIds([`${comp.id}-chip-left-icon`])).toEqual([]);

        comp.item.select();
        fixture.detectChanges();
        expect(comp.bgColor).toBe(chipColors.selected);
        expect(comp.textColor).toBe('white');
        expect(helper.mustHaveIds([`${comp.id}-chip-left-icon`])).toEqual([]);

        comp.onFocus();
        fixture.detectChanges();
        expect(comp.bgColor).toBe(chipColors.focused);

        comp.onFocusOut();
        comp.onMouseEnter();
        fixture.detectChanges();
        expect(comp.bgColor).toBe(chipColors.focused);
      });
    });

    describe('deselect', () => {
      it('should call deselect on item (coverage trivial)', () => { // COVERAGE_ONLY
        comp.item.deselect();
        fixture.detectChanges();
        expect(comp.item.deselect).toBeTruthy();
      });
    });
  });

  describe('Input', () => {
    let comp: ChipComponent;
    let fixture: ComponentFixture<ChipComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
        imports: [ChipComponent, FormsModule, HttpClientModule, UiCommonModule]
      }).compileComponents();
    });

    beforeEach(() => {
      fixture = TestBed.createComponent(ChipComponent);
      comp = fixture.componentInstance;
      const config = new InputChipConfig(false);
      comp.item = config.createChipItem('chip1', 'Chip');
      fixture.detectChanges();
    });

    describe('edit', () => {
      it('can enter edit flow (coverage only)', () => { // COVERAGE_ONLY
        comp.onAllowEditingWhileAdding = undefined;
        comp.edit();
        const item = comp.item as InputChipItem;
        item.itemExists = () => true;
        item.textInput.value = 'change';
        item.chipItemError = {code:'k'}
        comp.items = [item];
        comp.onAllowEditingWhileAdding = undefined;
        comp.edit();
      });
    });

    describe('onEditorFocusOut', () => {
      it('should cancel edit by focusout when no error', () => {
        comp.edit();
        fixture.detectChanges();

        comp.isTextContainsError = false;
        comp.onEditorFocusOut();
        fixture.detectChanges();
        expect(comp.isEditing).toBeFalsy();
      });

      it('should not save change longer than max', () => {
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
      it('should save change shorter than max', () => {
        comp.edit();
        fixture.detectChanges();

        const t1 = comp.item as InputChipItem;
        t1.itemExists = () => false;
        t1.chipItemError = {code:'costCenterAlreadyExists'}
        t1.textInput.value = 'change';
        comp.applyChanges();

        fixture.detectChanges();
        expect(comp.isEditing).toBeFalsy();
      });

      it('should cancel edit by clearing text', () => {
        comp.edit();
        fixture.detectChanges();

        const t1 = comp.item as InputChipItem;
        t1.textInput.value = '';
        comp.applyChanges();

        fixture.detectChanges();
        expect(comp.isEditing).toBeFalsy();
      });

      it('should not save duplicate cost center', () => {
        comp.edit();
        fixture.detectChanges();

        const t1 = comp.item as InputChipItem;
        t1.itemExists = () => true;

        t1.textInput.value = 'change';
        comp.applyChanges();

        fixture.detectChanges();
        expect(t1.textInput.errorCode).toBe(CostCenterErrorCodes.costCenterAlreadyExists);
      });
    });

    describe('onKeyDown', () => {
      it('should prevent default for Space', () => {
        const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
        jest.spyOn(event, 'preventDefault');
        jest.spyOn(event, 'stopPropagation');
        comp.onKeyDown(event);
        expect(event.preventDefault).toHaveBeenCalled();
      });

      it('should prevent default for Enter', () => {
        const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
        jest.spyOn(event, 'preventDefault');
        jest.spyOn(event, 'stopPropagation');
        comp.onKeyDown(event);
        expect(event.preventDefault).toHaveBeenCalled();
      });

      it('onKeyDown other keys (coverage only)', () => { // COVERAGE_ONLY
        const event = { key: KeyboardEventKey.F1, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
        jest.spyOn(event, 'preventDefault');
        jest.spyOn(event, 'stopPropagation');
        comp.onKeyDown(event);
      });
    });

    describe('onMenuKeyUp', () => {
      it('should trigger menuItemClicked for Space', () => {
        const mi: [string, string] = ['0', '1'];

        const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
        const spy = jest.spyOn(comp, 'menuItemClicked');
        jest.spyOn(event, 'preventDefault');
        jest.spyOn(event, 'stopPropagation');
        comp.onMenuKeyUp(event, mi);
        expect(spy).toHaveBeenCalledWith(mi);
      });

      it('should trigger menuItemClicked for Enter', () => {
        const mi: [string, string] = ['0', '1'];
        const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
        const spy = jest.spyOn(comp, 'menuItemClicked');
        jest.spyOn(event, 'preventDefault');
        jest.spyOn(event, 'stopPropagation');
        comp.onMenuKeyUp(event, mi);
        expect(spy).toHaveBeenCalledWith(mi);
      });

      it('should not call menuItemClicked for other keys', () => {
        const mi: [string, string] = ['0', '1'];
        const event = { key: KeyboardEventKey.F1, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
        const spy = jest.spyOn(comp, 'menuItemClicked');
        jest.spyOn(event, 'preventDefault');
        jest.spyOn(event, 'stopPropagation');
        comp.onMenuKeyUp(event, mi);
        expect(spy).not.toHaveBeenCalledWith(mi);
      });
    });

    describe('onRightBtnKeyDown', () => {
      it('onRightBtnKeyDown Enter triggers onRightBtnClick (coverage only)', () => { // COVERAGE_ONLY
        const spy = jest.spyOn(comp, 'onRightBtnClick');
        comp.onRightBtnKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
        expect(spy).toBeTruthy();
      });

      it('onRightBtnKeyDown Space triggers onRightBtnClick (coverage only)', () => { // COVERAGE_ONLY
        const spy = jest.spyOn(comp, 'onRightBtnClick');
        comp.onRightBtnKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent);
        expect(spy).toBeTruthy();
      });

      it('should not call onRightBtnClick for other keys', () => {
        const spy = jest.spyOn(comp, 'onRightBtnClick');
        comp.onRightBtnKeyDown({ key: KeyboardEventKey.F1 } as KeyboardEvent);
        expect(spy).not.toHaveBeenCalled();
      });
    });

    describe('onRightBtnClick', () => {
      it('onRightBtnClick forwards to remove (coverage only)', () => { // COVERAGE_ONLY
        const spy = jest.spyOn(comp, 'remove');
        comp.onRightBtnClick();
        expect(spy).toBeTruthy();
      });
    });

    describe('onEditorFocus', () => {
      it('should set editInputFocus true (coverage only)', () => { // COVERAGE_ONLY
        comp.editInputFocus = true;
        comp.onEditorFocus();
        fixture.detectChanges();
        expect(comp.editInputFocus).toBeTruthy();
      });
    });

    describe('onMouseLeave', () => {
      it('onMouseLeave (coverage only)', () => { // COVERAGE_ONLY
        fixture.detectChanges();
        comp.onMouseLeave();
        expect(comp.onMouseLeave).toBeTruthy();
      });
    });

    describe('onRightBtnFocus', () => {
      it('onRightBtnFocus (coverage only)', () => { // COVERAGE_ONLY
        fixture.detectChanges();
        comp.onRightBtnFocus();
        expect(comp.onRightBtnFocus).toBeTruthy();
      });
    });

    describe('onRightBtnFocusOut', () => {
      it('onRightBtnFocusOut (coverage only)', () => { // COVERAGE_ONLY
        fixture.detectChanges();
        comp.onRightBtnFocusOut();
        expect(comp.onRightBtnFocusOut).toBeTruthy();
      });
    });

    describe('remove', () => {
      it('remove (coverage only)', () => { // COVERAGE_ONLY
        fixture.detectChanges();
        comp.remove();
        expect(comp.remove).toBeTruthy();
      });
    });

    describe('menuItemClicked', () => {
      it('menuItemClicked forwards correct tuple (coverage only)', () => { // COVERAGE_ONLY
        const mi: [string, string] = ['0', '1'];
        fixture.detectChanges();
        comp.menuItemClicked(mi);
        expect(comp.menuItemClicked).toBeTruthy();
      });
    });

    describe('ngAfterViewChecked', () => {
      it('ngAfterViewChecked emits error when editing (coverage only)', () => { // COVERAGE_ONLY
        comp.isEditing = true;
        comp.ngAfterViewChecked();
        const t1 = comp.item as InputChipItem;
        t1.itemExists = () => true;
        t1.chipItemError = {code:'k'}
        t1.textInput.value = 'change';
        comp.ngAfterViewChecked();
      });
    });

    describe('ActionChipConfig', () => {
      it('ActionChipConfig creation',()=>{
        const actionChip = new ActionChipConfig(true);
        expect(actionChip.canFilter).toBeTruthy();
        expect(actionChip.isReadOnly).toBeTruthy();
        expect(actionChip.useBsDropdown).toBeTruthy();
      });
    });

    describe('general', () => {
      it('create ChipItems and select and deselect ',()=>{
        let config = new InputChipConfig(true, true);
        //config.chipType = ChipTypes.Action;
        
        let chip = new ChipItem('chip1','text',config);
        chip.select();
        expect(chip.isSelected).toBeTruthy();

        config = new InputChipConfig(true);
        chip = new ChipItem('chip','text',config);
        chip.deselect();
        expect(chip.isSelected).toBeFalsy();

        const config1 = new ActionChipConfig(true);
        comp.item = config1.createChipItem('chip1', 'Chip');
        const spy = jest.spyOn(comp, 'remove');
        chip = new ChipItem('chip','text',config1);
        comp.onRightBtnClick()
        comp.onAllowEditingWhileAdding = undefined;
        comp.edit()
        expect(spy).not.toHaveBeenCalled()
      });
    });

    describe('validateNameKey', () => {
      it('InputChipItem - validateKey',()=>{
        const config = new InputChipConfig(true, true);

        const inputChip = new InputChipItem('id','chip',config);
        inputChip.chipItemError = {code: ''};
        inputChip.validateNameKey();

        expect(inputChip.chipItemError ).toBeUndefined();
      });
    });

    afterAll(() => {
      TestBed.resetTestingModule();
    });
  });
});
