/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { TeklamepSharedWarningMessageBoxModule } from '@hcworkspace/teklamep/shared/warning-message-box';

import { UserDefinedSysPropsComponent } from './user-defined-sys-props.component';
import { SystemManagerShellComponent } from '../system-manager-shell/system-manager-shell.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { using } from 'jasmine-test-cases';

const testName = 'test-name';
const testCode = 'test-code';
const testName1 = 'test-name1';
const testCode1 = 'test-code1';

describe('UserDefinedSysPropsComponent UT', () => {
  let component: UserDefinedSysPropsComponent;
  let fixture: ComponentFixture<UserDefinedSysPropsComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TeklamepSharedButtonModule,
        TeklamepSharedSingleOptionListModule,
        FormsModule,
        TeklamepSharedWarningMessageBoxModule,
        TeklamepSharedErrorModule,
        TranslocoTestingModule,
        TeklamepSharedLoadingScreenModule
      ],
      declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserDefinedSysPropsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('userDefinedSystemNameCode', () => {
    spyOn(component.saveChanges, 'emit').and.callThrough();
    component.systemCode = testCode;
    component.systemName = testName;

    component.currentSystemCode = testCode1;
    component.currentSystemName = testName1;

    component.userDefinedSystemNameCode();

    expect(component.systemCode).toEqual(component.currentSystemCode);
    expect(component.systemName).toEqual(component.currentSystemName);
    expect(component.saveChanges.emit).toHaveBeenCalledWith({ name: testName1, code: testCode1 });
  });

  it('cancel', () => {
    spyOn(component.cancelChanges, 'emit').and.callThrough();
    component.areValuesChanged = true;

    component.cancel();

    expect(component.cancelChanges.emit).toHaveBeenCalledWith(true);
  });

  it('userDefinedSystemNameCode', () => {
    spyOn(component.deleteButtonDisabledChange, 'emit').and.callThrough();
    component.systemCode = testCode;
    component.systemName = testName;

    component.inputChanged(testName1, testCode1);

    expect(component.systemCode).not.toEqual(component.currentSystemCode);
    expect(component.systemName).not.toEqual(component.currentSystemName);
    expect(component.deleteButtonDisabledChange.emit).toHaveBeenCalledWith(true);
  });

  it('userDefinedSystemNameCode 2', () => {
    spyOn(component.deleteButtonDisabledChange, 'emit').and.callThrough();
    component.systemCode = testCode;
    component.systemName = testName;

    component.inputChanged(testName1, testCode1);
    component.inputChanged(testName, testCode);

    expect(component.systemCode).toEqual(component.currentSystemCode);
    expect(component.systemName).toEqual(component.currentSystemName);
    expect(component.deleteButtonDisabledChange.emit).toHaveBeenCalledWith(false);
  });

  using
    .cases(
      [true, true, true, false, true],
      [true, true, false, true, false],
      [true, false, true, false, false],
      [true, false, false, false, false],
      [false, false, false, true, false],
      [false, true, false, true, false]
    )
    .it(
      'focus system name in ngAfterViewChecked method',
      (
        systemNameInputEnabled: boolean,
        focusSystemNameInput: boolean,
        shellNewButtonDisabled: boolean,
        expectedFocusSystemNameInput: boolean,
        expectedFocusActionCall: boolean
      ) => {
        component.systemNameInputElement.nativeElement.disabled = !systemNameInputEnabled;
        component.focusSystemNameInput = focusSystemNameInput;
        component.shellNewButtonDisabled = shellNewButtonDisabled;
        spyOn(component.systemNameInputElement.nativeElement, 'focus');

        component.ngAfterViewChecked();

        expect(component.focusSystemNameInput).toBe(expectedFocusSystemNameInput);
        if (expectedFocusActionCall) {
          expect(component.systemNameInputElement.nativeElement.focus).toHaveBeenCalled();
        } else {
          expect(component.systemNameInputElement.nativeElement.focus).not.toHaveBeenCalled();
        }
      }
    );
});

describe('UserDefinedSysPropsComponent IT', () => {
  let component: UserDefinedSysPropsComponent;
  let fixture: ComponentFixture<UserDefinedSysPropsComponent>;

  const getButton = (buttonText: string) =>
    fixture.debugElement.queryAll(By.css('.btn')).find(element => element.nativeElement.innerText === buttonText);

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TeklamepSharedButtonModule,
        TeklamepSharedSingleOptionListModule,
        FormsModule,
        TeklamepSharedWarningMessageBoxModule,
        TeklamepSharedErrorModule,
        TranslocoTestingModule,
        TeklamepSharedLoadingScreenModule
      ],
      declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserDefinedSysPropsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('component initial state', () => {
    component.buttonsRemoved = false;

    fixture.detectChanges();

    // check the title paragraph
    const inputTitleParagraph = fixture.debugElement.query(By.css('.input-title'));
    expect(inputTitleParagraph).toBeTruthy();

    // check the system name input to be empty
    const systemName = fixture.debugElement.query(By.css('#system-name-input'));
    expect(systemName.nativeElement.value).toBe('');

    // check the system code input to be empty
    const systemCode = fixture.debugElement.query(By.css('#system-code-input'));
    expect(systemCode.nativeElement.value).toBe('');

    // check the buttons - they are not rendered initialy
    const buttons = fixture.debugElement.queryAll(By.css('.btn'));
    expect(buttons.length).toBe(0);
  });

  it('the user fills the form and submits', async () => {
    spyOn(component, 'userDefinedSystemNameCode').and.callThrough();
    spyOn(component.saveChanges, 'emit').and.callThrough();
    component.buttonsRemoved = true;

    fixture.detectChanges();
    await fixture.whenStable();

    const systemName = fixture.debugElement.query(By.css('#system-name-input'));
    systemName.nativeElement.value = testName;
    systemName.nativeElement.dispatchEvent(new Event('input'));

    const systemCode = fixture.debugElement.query(By.css('#system-code-input'));
    systemCode.nativeElement.value = testCode;
    systemCode.nativeElement.dispatchEvent(new Event('input'));

    // trigger the save
    const button = fixture.debugElement.query(By.css('#save-button'));
    button.nativeElement.dispatchEvent(new Event('click'));

    const cancelButton = getButton('en.cancel');
    expect(cancelButton.nativeElement.disabled).toBe(true);

    const saveButton = getButton('en.save');
    expect(saveButton.nativeElement.disabled).toBe(true);

    expect(component.userDefinedSystemNameCode).toHaveBeenCalled();
    expect(component.saveChanges.emit).toHaveBeenCalled();
  });

  it('the user is in edit mode and pressed cancel', async () => {
    spyOn(component.cancelChanges, 'emit').and.callThrough();
    component.systemName = testName;
    component.systemCode = testCode;
    component.buttonsRemoved = true;

    fixture.detectChanges();
    await fixture.whenStable();

    const systemName = fixture.debugElement.query(By.css('#system-name-input'));
    expect(systemName.nativeElement.value).toBe(testName);

    const systemCode = fixture.debugElement.query(By.css('#system-code-input'));
    expect(systemCode.nativeElement.value).toBe(testCode);

    // check the buttons - should be 2
    const buttons = fixture.debugElement.queryAll(By.css('.btn'));
    expect(buttons.length).toBe(2);

    // trigger the click
    const button = fixture.debugElement.query(By.css('#cancel-button'));
    button.nativeElement.dispatchEvent(new Event('click'));

    fixture.detectChanges();
    expect(component.cancelChanges.emit).toHaveBeenCalledWith(false);
  });

  it('the user is in edit mode and changes inputs', async () => {
    spyOn(component, 'inputChanged').and.callThrough();
    spyOn(component.deleteButtonDisabledChange, 'emit').and.callThrough();
    component.buttonsRemoved = true;
    component.systemName = testName;
    component.systemCode = testCode;
    fixture.detectChanges();
    await fixture.autoDetectChanges();

    const systemName = fixture.debugElement.query(By.css('#system-name-input'));
    systemName.nativeElement.value = testName1;
    systemName.nativeElement.dispatchEvent(new Event('input'));

    const systemCode = fixture.debugElement.query(By.css('#system-code-input'));
    systemCode.nativeElement.value = testCode1;
    systemCode.nativeElement.dispatchEvent(new Event('input'));

    const cancelButton = getButton('en.cancel');
    expect(cancelButton.nativeElement.disabled).toBe(false);

    const saveButton = getButton('en.save');
    expect(saveButton.nativeElement.disabled).toBe(false);

    expect(component.inputChanged).toHaveBeenCalled();
    expect(component.deleteButtonDisabledChange.emit).toHaveBeenCalled();
  });

  it('the user is in edit mode changes inputs to initial values', async () => {
    spyOn(component, 'inputChanged').and.callThrough();
    spyOn(component.deleteButtonDisabledChange, 'emit').and.callThrough();
    component.buttonsRemoved = true;
    component.systemName = testName;
    component.systemCode = testCode;

    fixture.detectChanges();
    await fixture.whenStable();

    const systemName = fixture.debugElement.query(By.css('#system-name-input'));
    systemName.nativeElement.value = testName1;
    systemName.nativeElement.dispatchEvent(new Event('input'));

    systemName.nativeElement.value = testName;
    systemName.nativeElement.dispatchEvent(new Event('input'));

    const cancelButton = getButton('en.cancel');
    expect(cancelButton.nativeElement.disabled).toBe(true);

    const saveButton = getButton('en.save');
    expect(saveButton.nativeElement.disabled).toBe(true);

    expect(component.inputChanged).toHaveBeenCalled();
    expect(component.deleteButtonDisabledChange.emit).toHaveBeenCalled();
  });

  it('the user clears inputs', async () => {
    spyOn(component, 'inputChanged').and.callThrough();
    component.buttonsRemoved = true;
    component.systemName = testName;
    component.systemCode = testCode;

    fixture.detectChanges();
    await fixture.whenStable();

    const systemName = fixture.debugElement.query(By.css('#system-name-input'));
    systemName.nativeElement.value = '';
    systemName.nativeElement.dispatchEvent(new Event('input'));

    const cancelButton = getButton('en.cancel');
    expect(cancelButton.nativeElement.disabled).toBe(true);

    const saveButton = getButton('en.save');
    expect(saveButton.nativeElement.disabled).toBe(true);

    expect(component.inputChanged).toHaveBeenCalled();
  });
});
