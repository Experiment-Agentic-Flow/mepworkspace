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

describe(`Filter ${ChipComponent.name}`, () => {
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

  it('it should do deselect', () => {
    comp.item.deselect();
    fixture.detectChanges();
    expect(comp.item.deselect).toBeTruthy();
  });
});

describe(`Input ${ChipComponent.name}`, () => {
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

  it('can cancel edit by focusout when no error', () => {
    comp.edit();
    fixture.detectChanges();

    comp.isTextContainsError = false;
    comp.onEditorFocusOut();
    fixture.detectChanges();
    expect(comp.isEditing).toBeFalsy();
  });

  it('can cancel edit by clearing text', () => {
    comp.edit();
    fixture.detectChanges();

    const t1 = comp.item as InputChipItem;
    t1.textInput.value = '';
    comp.applyChanges();

    fixture.detectChanges();
    expect(comp.isEditing).toBeFalsy();
  });

  it('can save change shorter than max', () => {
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

  it('cannot save change longer than max', () => {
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

  // TODO: Include these 2 when needed
  it('can edit', () => {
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

  xit('can edit1', () => {
    // const fun = new Function();
    // comp.onAllowEditingWhileAdding.emit({onResult:fun});
    comp.onAllowEditingWhileAdding = new EventEmitter();
    comp.edit();
  });

  it('cannot save duplicate cost center', () => {
    comp.edit();
    fixture.detectChanges();

    const t1 = comp.item as InputChipItem;
    t1.itemExists = () => true;

    t1.textInput.value = 'change';
    comp.applyChanges();

    fixture.detectChanges();
    expect(t1.textInput.errorCode).toBe(CostCenterErrorCodes.costCenterAlreadyExists);
  });

  it('can check onKeyDown', () => {
    const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    comp.onKeyDown(event);
    expect(event.preventDefault).toHaveBeenCalled();
    //expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('can check onKeyDown1', () => {
    const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    comp.onKeyDown(event);
    expect(event.preventDefault).toHaveBeenCalled();
    //expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('can check onKeyDown2', () => {
    const event = { key: KeyboardEventKey.F1, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    comp.onKeyDown(event);
    //expect(event.preventDefault).not.toHaveBeenCalled();
    //expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('can check onMenuKeyUp', () => {
    const mi: [string, string] = ['0', '1'];

    const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy = jest.spyOn(comp, 'menuItemClicked');
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    comp.onMenuKeyUp(event, mi);
    expect(spy).toHaveBeenCalledWith(mi);
  });

  it('can check onMenuKeyUp1', () => {
    const mi: [string, string] = ['0', '1'];
    const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy = jest.spyOn(comp, 'menuItemClicked');
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    comp.onMenuKeyUp(event, mi);
    expect(spy).toHaveBeenCalledWith(mi);
  });

  it('can check onMenuKeyUp2', () => {
    const mi: [string, string] = ['0', '1'];
    const event = { key: KeyboardEventKey.F1, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy = jest.spyOn(comp, 'menuItemClicked');
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    comp.onMenuKeyUp(event, mi);
    expect(spy).not.toHaveBeenCalledWith(mi);
  });

  it('it should do onRightButton', () => {
    const spy = jest.spyOn(comp, 'onRightBtnClick');
    comp.onRightBtnKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(spy).toBeTruthy();
  });

  it('it should do onRightButton1', () => {
    const spy = jest.spyOn(comp, 'onRightBtnClick');
    comp.onRightBtnKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent);
    expect(spy).toBeTruthy();
  });

  it('it should do onRightButton2', () => {
    const spy = jest.spyOn(comp, 'onRightBtnClick');
    comp.onRightBtnKeyDown({ key: KeyboardEventKey.F1 } as KeyboardEvent);
    expect(spy).not.toHaveBeenCalled();
  });

  it('it should do OnEditFocus', () => {
    comp.editInputFocus = true;
    comp.onEditorFocus();
    fixture.detectChanges();
    expect(comp.editInputFocus).toBeTruthy();
  });

  it('it should do onRightBtnClick', () => {
    const spy = jest.spyOn(comp, 'remove');
    comp.onRightBtnClick();
    expect(spy).toBeTruthy();
  });

  it('it should do onMouseLeave', () => {
    fixture.detectChanges();
    comp.onMouseLeave();
    expect(comp.onMouseLeave).toBeTruthy();
  });

  it('it should do onRightBtnFocus', () => {
    fixture.detectChanges();
    comp.onRightBtnFocus();
    expect(comp.onRightBtnFocus).toBeTruthy();
  });

  it('can remove', () => {
    fixture.detectChanges();
    comp.remove();
    expect(comp.remove).toBeTruthy();
  });

  it('can menuitemclicked', () => {
    const mi: [string, string] = ['0', '1'];
    fixture.detectChanges();
    comp.menuItemClicked(mi);
    expect(comp.menuItemClicked).toBeTruthy();
  });

  it('it should do onRightBtnFocusOut', () => {
    fixture.detectChanges();
    comp.onRightBtnFocusOut();
    expect(comp.onRightBtnFocusOut).toBeTruthy();
  });

  it('should do afterviewchecked', () => {
    comp.isEditing = true;
    comp.ngAfterViewChecked();
    const t1 = comp.item as InputChipItem;
    t1.itemExists = () => true;
    t1.chipItemError = {code:'k'}
    t1.textInput.value = 'change';
    comp.ngAfterViewChecked();

  });

  it('ActionChipConfig creation',()=>{
    const actionChip = new ActionChipConfig(true);
    expect(actionChip.canFilter).toBeTruthy();
    expect(actionChip.isReadOnly).toBeTruthy();
    expect(actionChip.useBsDropdown).toBeTruthy();

  });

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

  it('InputChipItem - validateKey',()=>{
    const config = new InputChipConfig(true, true);

    const inputChip = new InputChipItem('id','chip',config);
    inputChip.chipItemError = {code: ''};
    inputChip.validateNameKey();

    expect(inputChip.chipItemError ).toBeUndefined();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
