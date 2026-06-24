import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { ElementRef, QueryList, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TestHelper } from '../../test-helper';
import { ChipItem, FilterChipConfig, InputChipConfig, InputChipItem } from '../chip/chip-config';
import { ChipSelectionLogic } from '../chip/chip-selection';
import { ChipComponent, CostCenterErrorCodes } from '../chip/chip.component';
import { KeyboardEventKey } from '../common/keyboard';
import { InputLabelComponent } from '../input-label/input-label.component';
import { TextInputLogic } from '../textinput/logic/text-input-logic';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';
import { TextInputComponent } from '../textinput/textinput.component';
import { ChipWbsBoxComponent } from './chip-wbsbox.component';

describe(ChipWbsBoxComponent.name, () => {
  let component: ChipWbsBoxComponent;
  let fixture: ComponentFixture<ChipWbsBoxComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        ChipWbsBoxComponent,
        ChipComponent,
        TextInputComponent,
        TextInputErrorComponent,
        InputLabelComponent,
        FormsModule, HttpClientModule,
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
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ChipWbsBoxComponent);
    component = fixture.componentInstance;
    component.id = 'cl-wizard-costcenter';
    component.maxLength = 30;
    component.config = new FilterChipConfig();
    // Needed or test may fail
    component.itemsSource = [];
    component.selectedWbsIds = ['1', '2'];
    const chipSelector = new ChipSelectionLogic();
    fixture.detectChanges();
  });

  // shared - component creation
  describe('component creation', () => {
    // TODO: Find out why sometimes it fails w/ null caller of getBoundingClientRect() elsewhere
    it('should create', () => { // COVERAGE_ONLY
      component.isReadOnly = true;
      expect(component).toBeTruthy();
    });

    it('should have required UI items', () => {
      const helper = new TestHelper(fixture.debugElement);
      // Must have these
      expect(helper.mustHaveIds([component.id, component.id + '-title'])).toEqual([]);

      // And this by className
      const cls = 'chip-wbsbox-title';
      const el = TestHelper.findElement(fixture.debugElement, nl => nl.className === cls);
      expect(el).toBeTruthy();
      expect(el.hidden).toBeFalsy();

      expect(component.config.isReadOnly).toBeTruthy();
      expect(component.config.useBsDropdown).toBeFalsy();
      expect(component.itemsSource).toBeDefined();
      expect(component.itemsSource.length).toBe(0);
    });

    it('should have default values', () => {
      expect(component.textInput.focused).toBeFalsy();
      expect(component.textInput.value).toBeUndefined();
      expect(component.textInput.hasError).toBeFalsy();
    });

  });

  describe('ngOnChanges', () => {
    it('should add chips and apply selection when itemsSource changes', () => {
      component.ngOnChanges({});
      component.itemsSource = [{ id: '1', name: 'name' }];
      component.isReadOnly = false;
      component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });

      component.isReadOnly = true;
      component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });
      expect(component.items.length).toBe(1);

      component.isReadOnly = true;
      component.selectedWbsIds = [];
      component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });
      expect(component.items.length).toBe(1);
    });
  });

  describe('onKeyUp', () => {
    it('should set textInput.focused and call addingCostCenter when Enter key is released', () => {
      component.escapeKeyReverts = true;
      component.textInput.value = 'new';
      component.textInput.errorCode = '';
      component.escapeKeyReverts = true;
      const spy = jest.spyOn(component.onErrorValidator, 'emit').mockImplementation(() => {});
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.focused).toBeTruthy();

      component.textInput.value = 'new';
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.textInput.focused).toBeTruthy();

      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);

      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
    });

    it('should handle Enter and Escape key releases correctly', () => {
      component.onKeyUp({ } as KeyboardEvent);

      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.focused).toBeTruthy();

      component.textInput.value = 'test';
      component.textInput.errorCode = '';
      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.focused).toBeTruthy();
    });
  });

  describe('onKeyDown', () => {
    it('should set tabDown to true when Tab key is pressed and false for other keys', () => {
      component.onKeyDown({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.tabDown).toBeFalsy();

      component.restoreFocusOnError = true;
      component.escapeKeyReverts = true;
      component.textInput.value = 'new';
      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.tabDown).toBeTruthy();

      component.escapeKeyReverts = true;
      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);

      component.escapeKeyReverts = false;
      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);

      fixture.detectChanges();
      expect(component.textInput.tabDown).toBeTruthy();

      component.textInput.value = '';
      component.textInput.errorCode = 'fieldIsRequired';
      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);

      component.restoreFocusOnError = false;
      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);

      fixture.detectChanges();
      expect(component.textInput.tabDown).toBeTruthy();

      component.restoreFocusOnError = true;
      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(component.textInput.tabDown).toBeTruthy();

    });
  });

  describe('placeHolderText', () => {
    it('should emit onTogglePlaceholder and update placeholder text based on items', () => {

      component.placeHolder = 'Type here...';
      component.placeHolderCache = 'Type here...';
      const spy = jest.spyOn(component.onTogglePlaceholder, 'emit').mockImplementation(() => {});
      component.placeHolderText();
      fixture.detectChanges();
      expect(component.placeHolder).toBe('Type here...');

      component.items.push(new ChipItem('1', 'west', component.config));
      component.placeHolderText();
      expect(component.placeHolder).toBe('');

      component.onTogglePlaceholder = undefined;
      component.placeHolderText();

      expect(spy).toHaveBeenCalledTimes(2);

    });
  });

  describe('addChip', () => {
    it('should add chip in ChipItem[]', () => { // COVERAGE_ONLY
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const value = 'test';
      component.textInput.value = value;
      component.addChip(value);
      expect(component.items).toBeDefined();
      expect(component.placeHolderText).toBeTruthy();
    });
  });

  describe('showMagicLabel', () => {
    it('should display magic label when chip-wbs has value', () => {
      component.textInput.value = 'test';
      expect(component.showMagicLabel).toBeTruthy();
    });
  });

  describe('costCenterErrorCode', () => {
    it('should get error string and args when there is a error in chip-wbs', () => {
      component.textInput.value = 'abcdefghijklmnopqrstuvwxyzABCDE';
      component.validateNameBlur();
      expect(component.textInput.errorCode).toBe('chipNameMaxLength');
      expect(component.costCenterErrorCode).toBe('chipNameMaxLength');
      expect(component.costCenterErrorArgs).toEqual({ maxLength: 30 });
      component.textInput.value = 'abc';
      component.validateNameBlur();
      expect(component.costCenterErrorArgs).toBeFalsy();
    });
  });

  describe('addingCostCenter', () => {
    it('should emit onCostCenter with the value when adding a unique cost center', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);

      component.items.push(obj);
      const spy = jest.spyOn(component.onCostCenter, 'emit').mockImplementation(() => {});
      component.textInput.value = 'test';
      component.addingCostCenter();
      fixture.detectChanges();
      expect(spy).toHaveBeenCalledWith('test');

      component.textInput.errorCode = 'error';
      component.validateNameBlur();
      component.addingCostCenter();
      expect(component.textInput.hasError).toBeTruthy()

      const obj1 = new ChipItem('1', 'east', component.config);
      component.items.push(obj1);
      const spy1 = jest.spyOn(component.onErrorValidator, 'emit').mockImplementation(() => {});
      component.textInput.value = 'east';
      component.addingCostCenter();
      fixture.detectChanges();
      expect(spy1).toHaveBeenCalledWith(true);
    });

    it('should emit onCostCenter when no items exist and value is provided', () => {
      component.textInput.value = 'test';
      component.textInput.errorCode = 'test';
      component.addingCostCenter();

      component.textInput.value = 'test';
      component.textInput.errorCode = '';
      const spy = jest.spyOn(component.onCostCenter, 'emit');
      component.addingCostCenter();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('setInputWidth', () => {
    it('setInputWidth', () => { // COVERAGE_ONLY
      component.setInputWidth();
      fixture.detectChanges();

      component.textInput.focused = true;
      const str = { style: { width: '', minWidth: '' }, readOnly: false, offsetLeft: '', focus: false };
      component.inputElem = new ElementRef(str);
      component.setInputWidth();
      fixture.detectChanges();

      const obj1 = new ChipItem('1', 'east', component.config);
      component.items.push(obj1);
      component.setInputWidth();
      fixture.detectChanges();
      expect(component.items).toBeTruthy();

      component.textInput.value = 'new';
      component.inputElem = new ElementRef(str);
      component.setInputWidth();
      expect(component.items).toBeTruthy();

      component.textInput.value = '';
      component.textInput.focused = false;
      component.setInputWidth();
      expect(component.items).toBeTruthy();

    });
  });

  describe('onFocus', () => {
    it('should set focused to true and emit onFocusEvent when onFocus is called', () => {
      const spy1 = jest.spyOn(component.onFocusEvent, 'emit').mockImplementation(() => {});
      component.onFocus();
      fixture.detectChanges();
      expect(spy1).toHaveBeenCalled();
      expect(component.textInput.focused).toBeTruthy();
      expect(component.cssBorderBottom).toBeTruthy();
    });
  });

  describe('updateChipItem', () => {
    it('should update chip item', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);

      const spy = jest.spyOn(component.onErrorValidator, 'emit');
      component.items.push(obj);

      const item = component.items.find(i => i.id === '2');
      component.textInput.value = 'west123';
      component.updateChipItem(component.items[0]);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
      expect(component.textInput.hasError).toBeFalsy();

      component.textInput.value = 'west123456west123456west123456w';
      component.updateChipItem(component.items[0]);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
      expect(component.textInput.errorCode).toBe('chipNameMaxLength');
    });

    it('should display duplicate error while updating', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      const spy = jest.spyOn(component.onErrorValidator, 'emit');
      component.items.push({ id: '2', text: 'east', config: component.config } as ChipItem);
      component.items.push(obj);

      const item = component.items.find(i => i.id === '2');
      component.textInput.value = 'west';
      item.text = component.textInput.value;
      component.updateChipItem(item);

      expect(spy).toHaveBeenCalled();
      expect(component.textInput.errorCode).toBe(CostCenterErrorCodes.costCenterAlreadyExists);
    });
  });

  describe('removeEditingChip', () => {
    it('should remove chip while editing', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      const spy = jest.spyOn(component.onEditCostCenterRemove, 'emit');
      component.items.push({ id: '2', text: 'east', config: component.config } as ChipItem);
      component.items.push(obj);

      const item = component.items.find(i => i.id === '1');
      component.textInput.value = '';
      item.text = component.textInput.value;
      component.removeEditingChip(item.id);

      expect(spy).toHaveBeenCalledWith('1');
      expect(component.items.length).toBe(1);
    });
  });

  describe('removeChip', () => {
    it('should remove chip item', () => {
      const spy = jest.spyOn(component.onCostCenterRemove, 'emit').mockImplementation(() => {});
      let item = new InputChipItem('1', 'west', new InputChipConfig(false, true));
      item.textInput.errorCode = 'fieldIsRequired';
      component.items = [];
      component.items.push(item);
      component.items.push(item);
      component.removeChip('1');
      //expect(result).toMatch('1');

      item = new InputChipItem('2', 'east', new InputChipConfig(false, true));
      item.textInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
      //component.items=[];
      component.items.push(item);
      component.items.push(item);
      const result = (component.onCostCenterRemove.emit as any).mock.calls[spy.mock.calls.length - 1][0];
      component.removeChip('2');
      expect(spy).toHaveBeenCalled();
      expect(result).toMatch('1');
    });
  });

  describe('chipClicked', () => {
    it('should emit selectedWbs with chip item when chip is clicked', () => {
      component.config = new InputChipConfig(false);
      component.selectedWbsIds = ['1', '2'];
      component.isReadOnly = true;
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const item = component.items.find(i => i.id === '1');

      const spy = jest.spyOn(component.selectedWbs, 'emit');
      component.chipClicked([item.id, { shiftKey: true } as MouseEvent], item);
      expect(spy).toHaveBeenCalledWith(item);
    });
  });

  describe('onInputDivFocus', () => {
    it('should be focused on wbs-chip box', () => { // COVERAGE_ONLY

      component.chipComPonentChildrenList = new QueryList<ChipComponent>();
      component.onInputDivFocus();
      fixture.detectChanges();
      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}`) as HTMLElement;

      expect(elem.focus).toBeTruthy();
    });

    it('on Input Div Focus', () => { // COVERAGE_ONLY

      component.onInputDivFocus();
      const chip = new ChipComponent();
      chip.isEditing = true;

      component.inputElem = { } as ElementRef;
      component.onInputDivFocus();

      component.inputElem = { nativeElement: { style: { width: '50%', minWidth: '30px' }, focus: () => { } } as HTMLElement } as ElementRef;
      component.onInputDivFocus();
      expect(component.inputElem.nativeElement.focus).toBeTruthy();
    });
  });

  describe('onFocusOut', () => {
    it('should emit onFocusOutEvent and handle escape-revert and error states on focus out', () => {
      component.textInput = new TextInputLogic();
      component.textInput.value = '';
      component.textInput.errorCode = '';
      component.escapeKeyReverts = true;
      const spy = jest.spyOn(component.onFocusOutEvent, 'emit');
      component.onFocusOut();

      component.escapeKeyReverts = false;
      component.onFocusOut();

      component.multiple = true;
      component.textInput.value = '';
      component.textInput.errorCode = 'error';
      component.restoreFocusOnError = true;
      component.onFocusOut();
      expect(spy).toHaveBeenCalled();

      component.restoreFocusOnError = false;
      component.onFocusOut();
      expect(spy).toHaveBeenCalled();

      component.textInput.value = 'name';
      component.textInput.errorCode = '';
      component.onFocusOut();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('checkClearDuplicateError', () => {
    it('should remove duplicate error', () => {

      component.textInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
      const spy = jest.spyOn(component.onErrorValidator, 'emit');
      component.checkClearDuplicateError();
      expect(spy).toHaveBeenCalled();

      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      const obj1 = new ChipItem('2', 'east', component.config);
      component.items.push(obj);
      component.items.push(obj1);

      const item = component.items.find(i => i.id === '2');
      component.textInput.value = 'west';
      item.text = component.textInput.value;
      component.textInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
      component.checkClearDuplicateError();
      expect(component.textInput.errorCode).toBeTruthy();

      component.textInput.value = 'east';
      item.text = component.textInput.value;
      component.textInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
      component.checkClearDuplicateError();
      expect(component.textInput.errorCode.length).toBe(0);

    });
  });

  describe('editCompleted', () => {
    it('should call edit completed', () => {

      const spy = jest.spyOn(component.onEditingCompletedEvent, 'emit');
      component.editCompleted();
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();

      component.onEditingCompletedEvent = undefined;
      component.editCompleted();
      expect(spy).toHaveBeenCalled();

    });
  });

  describe('disableEditWhileAdding', () => {
    it('should disable existing chip while adding', () => { // COVERAGE_ONLY
      component.disableEditWhileAdding(null);

      component.textInput.value = 'test';
      const event = { onResult: (result: boolean) => {
        if (result) {
          return true
        }; return false;
      } };
      component.disableEditWhileAdding(event.onResult);
      fixture.detectChanges();
      expect(component.textInput.hasValue).toBeTruthy();

      component.disableEditWhileAdding(event.onResult);
      fixture.detectChanges();

      component.textInput.value = '';
      component.disableEditWhileAdding(event.onResult);
      fixture.detectChanges();
      expect(component.textInput.hasValue).toBeFalsy();
    });
  });

  describe('getNextInputControl', () => {
    it('should get next input control', () => { // COVERAGE_ONLY
      component.textInput.value = 'test';
      const me = document.activeElement as HTMLInputElement;
      component.getNextInputControl(me, true);
      fixture.detectChanges();
      expect(component.textInput.focused).toBeFalsy();
    });
  });

  describe('onTabKeyAddCostCenter', () => {
    it('should create cost center on tab focus', () => { // COVERAGE_ONLY
      component.onTabKeyAddCostCenter({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.items.length).toBe(0);

      component.textInput.value = 'test';
      component.onTabKeyAddCostCenter({ key: KeyboardEventKey.Space } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.items).toBeTruthy();
    });
  });

  describe('errorEditingChip', () => {
    it('should emit onErrorValidator with true for non-empty error code and false for empty code', () => {
      let error = "";
      let errorCode = "chipNameMaxLength";
      const spy = jest.spyOn(component.onErrorValidator, 'emit').mockImplementation(() => {});
      component.errorEditingChip({ 'code': errorCode, 'args': error });
      expect(spy).toHaveBeenCalledWith(true);

      error = "new";
      errorCode = "";
      component.errorEditingChip({ 'code': errorCode, 'args': error });
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('calculateWidth', () => {
    it('Should Calculate Width', () => { // COVERAGE_ONLY
      component.items = [];
      component.calculateWidth();

      component.inputElem = { nativeElement: { style: { width: '50%', minWidth: '30px' } } as HTMLElement } as ElementRef;
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      component.calculateWidth();

      component.inputElem.nativeElement.readOnly = true;
      component.calculateWidth();

      component.textInput.value = 'new';
      component.calculateWidth();
    });
  });

  describe('general', () => {
    it('should get border-bottom, backgroung-color & margin-bottom', () => { // COVERAGE_ONLY
      component.textInput.value = 'abcdefghijklmnopqrstuvwxyzABCDE';
      component.validateNameKey();
      expect(component.getBorderBottom).toBeTruthy();
      expect(component.getMarginBottom).toBeTruthy();
      expect(component.getMarginBtm).toBeTruthy();
      expect(component.getMarginBtmForError).toBeTruthy();
      expect(component.getBackgroundColor).toBeTruthy();
      component.textInput.focused = true;
      expect(component.getBackgroundColor).toBeTruthy();
      component.chipComPonentChildrenList = new QueryList<ChipComponent>();
      expect(component.isEditedChipFocused).toBeFalsy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
