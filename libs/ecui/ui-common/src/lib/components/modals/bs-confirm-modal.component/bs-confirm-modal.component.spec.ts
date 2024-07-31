import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';

import { BsConfirmModalComponent, ConfirmModalData, NumberConfig } from './bs-confirm-modal.component';

import { CostCenterDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ErrorMessagesComponent } from 'libs/ecui/utils-common/src/lib/components/errormessages/error-messages.component';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { KeyboardEventKey } from '../../common/keyboard';
import { InputLabelComponent } from '../../input-label/input-label.component';
import { PlusMinusTextInputComponent } from '../../plus-minus-textinput/plus-minus-textinput.component';
import { TextInputLogic, TextInputLogicMode } from '../../textinput/logic/text-input-logic';
import { TextInputErrorComponent } from '../../textinput/text-input-error/textinput-error.component';
import { TextInputComponent } from '../../textinput/textinput.component';

describe(BsConfirmModalComponent.name, () => {
  let component: BsConfirmModalComponent;
  let fixture: ComponentFixture<BsConfirmModalComponent>;
  const confirmText = 'remove';

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [
        BsConfirmModalComponent,
        PrimaryButtonComponent,
        InputLabelComponent,
        TextInputComponent,
        TextInputErrorComponent,
        ErrorMessagesComponent,
        PlusMinusTextInputComponent
      ],
      imports: [FormsModule, RouterTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BsConfirmModalComponent);
    component = fixture.componentInstance;
    component.id = 'bs-simple';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('has required UI', () => {
    const data = createConfirmData(false);
    component.init(data);
    component.closeClickOutside = true;
    component.show();

    component.modalDialog = false;
    component.show();

    fixture.detectChanges();
    //expect(document.activeElement.id).toBe(`logic-${component.id}`);
    expect(component.okDisabled).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([
      component.id,
      `title-${component.id}`,
      `paragraphs-${component.id}`,
      `label-${component.id}`,
      `name-text-${component.id}`,
      `buttons-${component.id}`
    ]);
  });

  it('should work with confirmText', () => {
    const data = createConfirmData(false);
    component.init(data);
    component.show();

    fixture.detectChanges();

    component.value = confirmText;
    fixture.detectChanges();
    expect(component.okDisabled).toBeFalsy();

    const spy = spyOn(component.okClicked, 'emit');
    component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);

    component.value = confirmText.substr(0, confirmText.length - 1);
    component.onKeyDown({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent);

    fixture.detectChanges();
    expect(component.okDisabled).toBeTruthy();

    component.validatorBlur = undefined;
    component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);

    expect(component.okDisabled).toBeTruthy();
  });

  it('should work w/ validators', () => {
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

  it('should work with validators when isInputLabel is true', () => {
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

  it('can focus out', () => {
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

  it('create modalAdapter', () => {
    const data = createConfirmData(true);
    const adapter = new ModalAdapter(component.id, component,{init: () => true});
    adapter.init(data);
    adapter.show();

    adapter.modal.init = undefined;
    adapter.init(data);

    const adapter1 = new ModalAdapter(component.id, component,undefined)
    adapter1.init(data);
    adapter1.hide();

    component.value = '  ';
    component.onFocusOut();

    fixture.detectChanges();
    expect(component.focused).toBeFalsy();
    expect(component.errorCode).toBe('fieldIsRequired');
  });

  function createConfirmData(validate: boolean): ConfirmModalData {
    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = 'Title';
    data.paragraphs = ['Paragraph'];
    data.okText = 'OK';

    data.confirmText = confirmText;
    data.inputLabel = 'Label';
    data.inputLength = CostCenterDto.constraints.name.maxLength + 1;

    if (validate) {
      data.validatorKey = (logic: any) => {
        if (logic.value.length > CostCenterDto.constraints.name.maxLength) {
          logic.errorCode = 'fieldMustBeFewerChars';
          logic.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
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

  it('should handle numberConfig', () => {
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

  it('on Cancel click, emit event', () => {
    component.showInput = false;
    component.show();

    document.getElementById(`logic-${component.id}`).id = 'id';
    fixture.detectChanges();
    component.showInput = true;
    component.show();

    const spy = spyOn(component.cancelClicked, 'emit');

    component.onCancel();
    expect(spy).toHaveBeenCalled();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
