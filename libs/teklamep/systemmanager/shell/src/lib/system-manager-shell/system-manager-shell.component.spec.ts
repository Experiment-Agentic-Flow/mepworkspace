/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemManagerShellComponent } from './system-manager-shell.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { FormsModule } from '@angular/forms';
import { UserDefinedSysPropsComponent } from '../user-defined-sys-props/user-defined-sys-props.component';
import { TeklamepSharedWarningMessageBoxModule } from '@hcworkspace/teklamep/shared/warning-message-box';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

describe('SystemManagerShellComponent', () => {
  const disciplineListMock = [{ name: 'testDiscipline1' }, { name: 'testDiscipline2' }];
  const systemTypeListMock = [{ name: 'testSystemType1' }, { name: 'testSystemType2' }];
  const systemNameCodeMock = [
    { name: 'testSystemName1', code: 'testSystemCode1' },
    { name: 'testSystemName2', code: 'testSystemCode2' }
  ];

  let component: SystemManagerShellComponent;
  let fixture: ComponentFixture<SystemManagerShellComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TeklamepSharedButtonModule,
        TeklamepSharedSingleOptionListModule,
        FormsModule,
        TeklamepSharedWarningMessageBoxModule,
        TeklamepSharedErrorModule,
        TranslocoTestingModule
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

    fixture = TestBed.createComponent(SystemManagerShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit method', () => {
    spyOn(JSON, 'parse');
    spyOn(component as any, 'populateLists');

    component.ngOnInit();

    expect((component as any).populateLists).toHaveBeenCalledTimes(1);
  });

  it('test populate lists', () => {
    spyOn((component as any).dataManager, 'getData');
    spyOnProperty((component as any).dataManager, 'disciplines', 'get').and.returnValue(disciplineListMock);
    spyOnProperty((component as any).dataManager, 'systemTypes', 'get').and.returnValue(systemTypeListMock);
    (component as any).populateLists();

    expect((component as any).dataManager.getData).toHaveBeenCalledTimes(1);
    expect(component.disciplineList).toEqual(disciplineListMock);
    expect(component.systemTypeList).toEqual(systemTypeListMock);
  });

  it('should change the isWarningVisible to false', () => {
    (component as any).isWarningVisible = true;

    component.deleteWarningConfirmation(true);

    expect((component as any).isWarningVisible).toBeFalsy();
  });

  it('should filter the system types and deselect if they are any left', () => {
    const testIndex = 1;
    spyOn((component as any).dataManager, 'filterSystemTypes').and.returnValue(systemTypeListMock);

    component.onSelectDiscipline(testIndex);

    expect((component as any).dataManager.filterSystemTypes).toHaveBeenCalledTimes(1);
    expect(component.selectedDisciplineIndex).toEqual(testIndex);
    expect(component.selectedSystemTypeIndex).toEqual((component as any).unselectIndex);
    expect(component.systemTypeList).toEqual(systemTypeListMock);
    expect(component.systemNameCodeList).toEqual([]);
  });

  it('should deselect the discipline and repopulate the system types list', () => {
    const testIndex = (component as any).unselectIndex;

    spyOn(component, 'onSelectSystemType');

    spyOnProperty((component as any).dataManager, 'systemTypes', 'get').and.returnValue(systemTypeListMock);
    component.onSelectDiscipline(testIndex);

    expect(component.systemTypeList).toEqual(systemTypeListMock);
    expect(component.onSelectSystemType).toHaveBeenCalledWith(testIndex);
    expect(component.selectedDisciplineIndex).toEqual(testIndex);
    expect(component.selectedSystemTypeIndex).toEqual(testIndex);
  });

  it('should populate the system nameCode list and deselect if they are any left', () => {
    const testIndex = 1;
    spyOn((component as any).dataManager, 'filterSystemNameCodes').and.returnValue(systemNameCodeMock);
    spyOn(component as any, 'preselectDiscipline');

    component.onSelectSystemType(testIndex);

    expect((component as any).preselectDiscipline).toHaveBeenCalledTimes(1);
    expect((component as any).dataManager.filterSystemNameCodes).toHaveBeenCalledTimes(1);
    expect(component.selectedSystemTypeIndex).toEqual(testIndex);
    expect(component.selectedSystemNameCodeIndex).toEqual((component as any).unselectIndex);
    expect(component.systemNameCodeList).toEqual(systemNameCodeMock);
  });

  it('should deselect the system type and empty the system nameCode list', () => {
    const testIndex = (component as any).unselectIndex;

    spyOn(component, 'onSelectSystemNameCode');

    component.onSelectSystemType(testIndex);

    expect(component.onSelectSystemNameCode).toHaveBeenCalledWith(testIndex);
    expect(component.selectedSystemTypeIndex).toEqual(testIndex);
    expect(component.selectedSystemNameCodeIndex).toEqual(testIndex);
    expect(component.systemNameCodeList).toEqual([]);
  });

  it('should select the system nameCode', () => {
    const testIndex = 1;

    component.onSelectSystemNameCode(testIndex);

    expect(component.selectedSystemNameCodeIndex).toEqual(testIndex);
  });

  it('should not preselect a discipline', () => {
    const testSystemKey = 'test';
    const testDisciplineKey = 'test2';
    component.selectedDisciplineIndex = 0;
    component.disciplineList = [{ name: 'testDiscipline', key: testDisciplineKey }];
    spyOn((component as any).dataManager, 'getDisciplineKeyOfSystemType').and.returnValue(testDisciplineKey);
    spyOn((component as any).dataManager, 'filterSystemTypes');

    (component as any).preselectDiscipline(testSystemKey);

    expect((component as any).dataManager.getDisciplineKeyOfSystemType).toHaveBeenCalledWith(testSystemKey);
    expect(component.selectedDisciplineIndex).toEqual(0);
    expect((component as any).dataManager.filterSystemTypes).toHaveBeenCalledTimes(0);
  });

  it('should preselect a discipline', () => {
    const testSystemKey = 'test22';
    const testDisciplines = [{ key: 'test1', name: 'testDiscipline' }, { key: 'test2', name: 'testDiscipline2' }];
    const testSystemTypes = [{ key: 'test22', name: 'testSystemType' }, { key: 'test22', name: 'testSystemType2' }];
    component.disciplineList = testDisciplines;
    component.selectedDisciplineIndex = 1;
    spyOn((component as any).dataManager, 'getDisciplineKeyOfSystemType').and.returnValue(testDisciplines[0].key);
    spyOn((component as any).dataManager, 'filterSystemTypes').and.returnValue(testSystemTypes);

    (component as any).preselectDiscipline(testSystemKey);

    expect((component as any).dataManager.getDisciplineKeyOfSystemType).toHaveBeenCalledWith(testSystemKey);
    expect(component.selectedDisciplineIndex).toEqual(0);
    expect((component as any).dataManager.filterSystemTypes).toHaveBeenCalledTimes(1);
    expect(component.systemTypeList).toEqual(testSystemTypes);
    expect(component.selectedSystemTypeIndex).toEqual(0);
  });

  using
    .cases([false, false], [false, true], [true, false], [true, true])
    .it('test set user inputs', (fieldsDisabled, buttonsVisible) => {
      const testSystemName = 'testSystemName';
      const testSystemCode = 'testSystemCode';

      (component as any).setUserInputs(testSystemName, testSystemCode, fieldsDisabled, buttonsVisible);

      expect(component.userInputSystemName).toEqual(testSystemName);
      expect(component.userInputSystemCode).toEqual(testSystemCode);
      expect(component.userInputFieldsDisabled).toEqual(fieldsDisabled);
      expect(component.userInputButtonsVisible).toEqual(buttonsVisible);
    });

  using
    .cases([false, false], [false, true], [true, false], [true, true])
    .it('test disable delete button on edit mode', (disable, disabledOnEditMode) => {
      (component as any).setDisabledStateOnDeleteButtons(disable, disabledOnEditMode);

      expect(component.deleteButtonDisabled).toEqual(disable);
      expect(component.deleteButtonOnEditDisabled).toEqual(disabledOnEditMode);
    });

  using
    .cases([false, false], [false, true], [true, false], [true, true])
    .it('test disable delete button and Name-Code list', (disableDelete, disableList) => {
      (component as any).disableDeleteButtonAndNameCodeList(disableDelete, disableList);

      expect(component.deleteButtonDisabled).toEqual(disableDelete);
      expect(component.systemNameCodeListDisabled).toEqual(disableList);
    });

  it('test inputs title and index reset', () => {
    const testTitle = 'Title for test';

    (component as any).resetInputsTitleAndNameCodeIndex(testTitle);

    expect(component.userInputTitleText).toEqual(testTitle);
    expect(component.selectedSystemNameCodeIndex).toEqual(-1);
  });
});
