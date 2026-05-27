import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TestHelper } from '../../../test-helper';

import { BsConfirmModalComponent } from './bs-confirm-modal.component';
import { ConfirmModalData } from './confirm-modal-data';
import { NumberConfig } from './number-config';

import { ModalAdapter } from '../modal-adapter';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { KeyboardEventKey } from '../../common/keyboard';
import { InputLabelComponent } from '../../input-label/input-label.component';
import { PlusMinusTextInputComponent } from '../../plus-minus-textinput/plus-minus-textinput.component';
import { TextInputLogic, TextInputLogicMode } from '../../textinput/logic/text-input-logic';
import { TextInputErrorComponent } from '../../textinput/text-input-error/textinput-error.component';
import { TextInputComponent } from '../../textinput/textinput.component';

describe('BsConfirmModalComponent', () => {
  let component: BsConfirmModalComponent;
  let fixture: ComponentFixture<BsConfirmModalComponent>;
  const confirmText = 'remove';

  // Shared TestBed and component setup
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BsConfirmModalComponent,
        PrimaryButtonComponent,
        InputLabelComponent,
        TextInputComponent,
        TextInputErrorComponent,
        PlusMinusTextInputComponent,
        FormsModule, RouterTestingModule,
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
    fixture = TestBed.createComponent(BsConfirmModalComponent);
    component = fixture.componentInstance;
    component.id = 'bs-simple';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('show', () => {
    it('should render required UI elements and disable ok when confirmText has not been entered', () => {
      const data = createConfirmData(false);
      component.init(data);
      component.closeClickOutside = true;
      component.show();

      component.modalDialog = false;
      component.show();

      fixture.detectChanges();
      expect(component.okDisabled).toBeTruthy();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([
        component.id,
        `title-${component.id}`,
        `paragraphs-${component.id}`,
        `label-${component.id}`,
        `name-text-${component.id}`,
        `buttons-${component.id}`
      ])).toEqual([]);
    });
  });

  describe('onKeyDown', () => {
    it('should emit okClicked when Enter is pressed with valid confirmText', () => {
      const data = createConfirmData(false);
      component.init(data);
      component.show();

      fixture.detectChanges();

      component.value = confirmText;
      fixture.detectChanges();
      expect(component.okDisabled).toBeFalsy();

      const spy = jest.spyOn(component.okClicked, 'emit');
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();

      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);

      component.value = confirmText.substring(0, confirmText.length - 1);
      component.onKeyDown({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent);

      fixture.detectChanges();
      expect(component.okDisabled).toBeTruthy();

      component.validatorBlur = undefined;
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(component.okDisabled).toBeTruthy();
    });

    it('should validate input and trim value when validators are configured', () => {
      const data = createConfirmData(true);
      component.init(data);
      component.show();

      component.value = '012345678901234567890123456789a';
      component.isInputLabel = true;
      fixture.detectChanges();
      expect(component.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.okDisabled).toBeTruthy();

      component.value = '  ';
      component.isInputLabel = true;
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.errorCode).toBe('fieldIsRequired');
      expect(component.okDisabled).toBeTruthy();

      component.value = '  aa  ';
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.errorCode).toBe('');
      expect(component.value).toBe('aa');

      component.value = '';
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.okDisabled).toBeTruthy();
    });
  });

  describe('okDisabled', () => {
    it('should return false when isInputLabel is true with no validator and empty value', () => {
      const data = createConfirmData(false);
      component.init(data);
      component.show();

      fixture.detectChanges();
      component.isInputLabel = true;
      component.value = '';
      expect(component.okDisabled).toBeFalsy();

      component.inputType = 'number';
      expect(component.okDisabled).toBeFalsy();

      component.isInputLabel = false;
      component.numberConfig = undefined;
      expect(component.okDisabled).toBeTruthy();
    });

    it('should reflect numberConfig validity when inputType is number', () => {
      component.inputType = 'number';
      component.numberConfig = new NumberConfig();
      component.numberConfig.minimumValue = 1;
      component.numberConfig.maximumValue = 10;

      expect(component.numberConfig.okDisabled).toBeTruthy();
      component.numberConfig.logic = new TextInputLogic(TextInputLogicMode.Integer);
      component.numberConfig.logic.setInitialValue(component.numberConfig.minimumValue);

      fixture.detectChanges();
      expect(component.okDisabled).toBeFalsy();

      component.numberConfig.logic.setValueDirect('test');
      component.numberConfig.onFocusOut();

      component.numberConfig.logic.setValueDirect('');
      component.numberConfig.onFocusOut();
      expect(component.numberConfig.logic.value).toEqual(component.numberConfig.minimumValue.toString());
    });
  });

  describe('onFocusOut', () => {
    it('should set focused to false and run validatorBlur when focusing out', () => {
      const data = createConfirmData(true);
      component.init(data);
      component.show();

      component.value = '  ';
      component.onFocusOut();

      fixture.detectChanges();
      expect(component.focused).toBeFalsy();
      expect(component.errorCode).toBe('fieldIsRequired');

      component.value = 'aa';
      component.onFocusOut();

      fixture.detectChanges();

      component.validatorBlur = undefined;
      component.onFocusOut();

      expect(component.errorCode).toBe('');
    });
  });

  function createConfirmData(validate: boolean): ConfirmModalData {
    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = 'Title';
    data.paragraphs = ['Paragraph'];
    data.okText = 'OK';

    data.confirmText = confirmText;
    data.inputLabel = 'Label';
    const maxLength = 30;
    data.inputLength = maxLength + 1;

    if (validate) {
      data.validatorKey = (logic: any) => {
        if (logic.value.length > maxLength) {
          logic.errorCode = 'fieldMustBeFewerChars';
          logic.errorArgs = { maxLength: maxLength };
          return false;
        }
        logic.errorCode = '';
        return true;
      };
      data.validatorBlur = (logic: any) => {
        if (!logic.hasChanges) {
          return true;
        }
        if (!logic.hasValue) {
          logic.errorCode = 'fieldIsRequired';
          return false;
        }

        logic.value = logic.value.trim();
        return true;
      };
    }

    data.cancelText = 'Cancel';

    return data;
  }

  describe('onCancel', () => {
    it('should emit cancelClicked when onCancel is called', () => {
      component.showInput = false;
      component.show();

      document.getElementById(`logic-${component.id}`).id = 'id';
      fixture.detectChanges();
      component.showInput = true;
      component.show();

      const spy = jest.spyOn(component.cancelClicked, 'emit');

      component.onCancel();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('ModalAdapter', () => {
    it('should delegate init and show to the component, and handle undefined modal.init gracefully', () => {
      const data = createConfirmData(true);
      const initSpy = jest.spyOn(component, 'init');
      const showSpy = jest.spyOn(component, 'show');

      const adapter = new ModalAdapter(component.id, component, { init: () => true });
      adapter.init(data);
      adapter.show();

      expect(initSpy).toHaveBeenCalledWith(data);
      expect(showSpy).toHaveBeenCalled();

      adapter.modal.init = undefined;
      expect(() => adapter.init(data)).not.toThrow();
    });

    it('should delegate hide to the component when adapter.hide is called with undefined contentComponent', () => {
      const data = createConfirmData(true);
      const hideSpy = jest.spyOn(component, 'hide');

      const adapter = new ModalAdapter(component.id, component, undefined);
      adapter.init(data);
      adapter.hide();

      expect(hideSpy).toHaveBeenCalled();
    });
  });
  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
