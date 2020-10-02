/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemManagerShellComponent } from './system-manager-shell.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { SortingCriteria, TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { FormsModule } from '@angular/forms';
import { UserDefinedSysPropsComponent } from '../user-defined-sys-props/user-defined-sys-props.component';
import { ReceiveMessageHandler } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { SystemManagerRequestController } from './system-manager-request.controller';
import { TeklamepSharedWarningMessageBoxModule } from '@hcworkspace/teklamep/shared/warning-message-box';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { ReceiveMessageHandlerMock, SystemManagerRequestControllerMock } from './system-manager.controllers.mocks';
import { By } from '@angular/platform-browser';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { ListProperty } from '@hcworkspace/teklamep/systemmanager/util';
import { SystemManagerComponentMocks } from './system-manager-shell.component.mocks';

describe('SystemManagerShellComponent', () => {
  const unselectIndex = -1;
  const disciplineListMock = [
    { name: 'testDiscipline1', key: 'testDisciplineKey1' },
    { name: 'testDiscipline2', key: 'testDisciplineKey2' }
  ];
  const systemTypeListMock = [
    { name: 'testSystemType1', key: 'testSystemTypeKey1' },
    { name: 'testSystemType2', key: 'testSystemTypeKey2' }
  ];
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
        },
        { provide: ReceiveMessageHandler, useClass: ReceiveMessageHandlerMock },
        { provide: SystemManagerRequestController, useClass: SystemManagerRequestControllerMock }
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

  using
    .cases([disciplineListMock, 1], [undefined, 0], [null, 0])
    .it('ngOnInit method', (disciplineList, getDisciplineListCalledTime) => {
      component.disciplineList = disciplineList;
      spyOn(JSON, 'parse');
      spyOn(component as any, 'populateLists');
      spyOn(component as any, 'getSelectedDiscipline');

      component.ngOnInit();

      expect((component as any).populateLists).toHaveBeenCalledTimes(1);
      expect((component as any).getSelectedDiscipline).toHaveBeenCalledTimes(getDisciplineListCalledTime);
    });

  using
    .cases([disciplineListMock, false], [[], true], [null, true])
    .it('Populate lists', (disciplineList, showLoadingScreen) => {
      spyOn((component as any).dataManager, 'getData').and.returnValue(disciplineList);
      (component as any).populateLists();

      expect((component as any).dataManager.getData).toHaveBeenCalledTimes(1);
      expect(component.disciplineList).toEqual(disciplineList);
      expect(component.showLoadingScreenOnDisciplineList).toEqual(showLoadingScreen);
    });

  using
    .cases(['Heating', 1], [undefined, 0])
    .it('Get Selected Discipline', (preselectedDiscipline, preselectedDisciplineCalledTimes) => {
      (component as any).preselectedDiscipline = undefined;
      spyOn((component as any).dataManager, 'getSelectedDiscipline').and.returnValue(preselectedDiscipline);
      const preselectedDisciplineSpy = spyOn(component as any, 'preselectDiscipline');

      (component as any).ngOnInit();

      expect(preselectedDisciplineSpy).toHaveBeenCalledTimes(preselectedDisciplineCalledTimes);
    });

  using
    .cases([undefined, 0], ['OtherValue', 0])
    .it('Preselect Discipline - no valid selection', preselectedDiscipline => {
      component.disciplineList = disciplineListMock;
      const onSelectDisciplineSpy = spyOn(component as any, 'onSelectDiscipline');

      (component as any).preselectDiscipline(preselectedDiscipline);

      expect(onSelectDisciplineSpy).toHaveBeenCalledTimes(0);
    });

  using
    .cases(['testDiscipline1', 0], ['testDiscipline2', 1])
    .it('Preselect Discipline - valid selection', (preselectedDiscipline, onSelectDisciplineIndex) => {
      component.disciplineList = disciplineListMock;
      const onSelectDisciplineSpy = spyOn(component as any, 'onSelectDiscipline');

      (component as any).preselectDiscipline(preselectedDiscipline);

      expect(onSelectDisciplineSpy).toHaveBeenCalledTimes(1);
      expect(onSelectDisciplineSpy).toHaveBeenCalledWith(onSelectDisciplineIndex);
    });

  it('onSelectDiscipline - select a discipline', () => {
    const testIndex = 0;
    spyOn(component as any, 'setUserInputs');
    spyOn(component as any, 'disableDeleteButtonAndNameCodeList');
    spyOn((component as any).dataManager, 'filterSystemTypes');

    component.disciplineList = disciplineListMock;
    component.onSelectDiscipline(testIndex);

    expect((component as any).setUserInputs).toHaveBeenCalledWith(undefined, undefined);
    expect((component as any).disableDeleteButtonAndNameCodeList).toHaveBeenCalledWith(true, false);
    expect((component as any).dataManager.filterSystemTypes).toHaveBeenCalledWith(disciplineListMock[0].key);
    expect(component.selectedDisciplineIndex).toEqual(testIndex);
    expect(component.newButtonDisabled).toEqual(true);
    expect(component.userInputTitleText).toEqual('systemNameCode');
    expect(component.selectedSystemTypeIndex).toEqual(unselectIndex);
    expect(component.systemNameCodeList).toEqual([]);
  });

  it('onSelectDiscipline - deselect a discipline', () => {
    const testIndex = unselectIndex;
    spyOn(component as any, 'setUserInputs');
    spyOn(component as any, 'disableDeleteButtonAndNameCodeList');
    spyOn((component as any).dataManager, 'filterSystemTypes');
    spyOn(component as any, 'onSelectSystemType').and.callFake(() => {});

    component.disciplineList = disciplineListMock;
    component.onSelectDiscipline(testIndex);

    expect((component as any).onSelectSystemType).toHaveBeenCalledWith(unselectIndex);
    expect((component as any).setUserInputs).toHaveBeenCalledTimes(0);
    expect((component as any).disableDeleteButtonAndNameCodeList).toHaveBeenCalledTimes(0);
    expect((component as any).dataManager.filterSystemTypes).toHaveBeenCalledTimes(0);
    expect(component.selectedDisciplineIndex).toEqual(testIndex);
  });

  using
    .cases([[], false], [systemNameCodeMock, false], [[{ name: 'testSystemName1', code: 'testSystemCode1' }], true])
    .it('onSelectSystemType - select a system type', (expectedSystemNameCodeList, expectedDeleteButonOnEdit) => {
      const testIndex = 0;
      spyOn(component as any, 'setUserInputs');
      spyOn(component as any, 'disableDeleteButtonAndNameCodeList');
      spyOn(component as any, 'resetInputsTitleAndNameCodeIndex');
      spyOn((component as any).dataManager, 'filterSystemNameCodes').and.returnValue(expectedSystemNameCodeList);

      component.systemTypeList = systemTypeListMock;
      component.onSelectSystemType(testIndex);

      expect((component as any).setUserInputs).toHaveBeenCalledWith(undefined, undefined);
      expect((component as any).disableDeleteButtonAndNameCodeList).toHaveBeenCalledWith(true, false);
      expect((component as any).resetInputsTitleAndNameCodeIndex).toHaveBeenCalledWith('systemNameCode');
      expect((component as any).dataManager.filterSystemNameCodes).toHaveBeenCalledWith(systemTypeListMock[0].key);
      expect(component.newButtonDisabled).toEqual(false);
      expect(component.selectedSystemTypeIndex).toEqual(testIndex);
      expect(component.userInputTitleText).toEqual('systemNameCode');
      expect(component.systemNameCodeList).toEqual(expectedSystemNameCodeList);
      expect(component.deleteButtonOnEditDisabled).toEqual(expectedDeleteButonOnEdit);
    });

  it('onSelectSystemType - deselect a system type', () => {
    const testIndex = unselectIndex;
    spyOn(component as any, 'setUserInputs');
    spyOn(component as any, 'disableDeleteButtonAndNameCodeList');
    spyOn(component as any, 'resetInputsTitleAndNameCodeIndex');
    spyOn((component as any).dataManager, 'filterSystemNameCodes');

    component.systemTypeList = systemTypeListMock;
    component.onSelectSystemType(testIndex);

    expect((component as any).setUserInputs).toHaveBeenCalledWith(undefined, undefined);
    expect((component as any).disableDeleteButtonAndNameCodeList).toHaveBeenCalledWith(true, false);
    expect((component as any).resetInputsTitleAndNameCodeIndex).toHaveBeenCalledWith('systemNameCode');
    expect((component as any).dataManager.filterSystemNameCodes).toHaveBeenCalledTimes(0);
    expect(component.newButtonDisabled).toEqual(true);
    expect(component.systemNameCodeList).toEqual([]);
    expect(component.userInputTitleText).toEqual('systemNameCode');
    expect(component.selectedSystemTypeIndex).toEqual(testIndex);
    expect(component.selectedSystemNameCodeIndex).toEqual(unselectIndex);
  });

  using
    .cases([systemNameCodeMock, false], [[{ name: 'testSystemName1', code: 'testSystemCode1' }], true])
    .it(
      'onSelectSystemNameCode - select a system nameCode',
      (expectedSystemNameCodeList, expectedDeleteButtonValue) => {
        const testIndex = 0;
        spyOn(component as any, 'setUserInputs');
        spyOn(component as any, 'setDisabledStateOnDeleteButtons');

        component.systemNameCodeList = expectedSystemNameCodeList;
        component.onSelectSystemNameCode(testIndex);

        expect((component as any).setUserInputs).toHaveBeenCalledWith(
          systemNameCodeMock[testIndex].name,
          systemNameCodeMock[testIndex].code,
          false,
          true,
          true
        );
        expect((component as any).setDisabledStateOnDeleteButtons).toHaveBeenCalledWith(
          false,
          expectedDeleteButtonValue
        );
        expect(component.userInputTitleText).toEqual('editSystemNameCode');
        expect(component.selectedSystemNameCodeIndex).toEqual(testIndex);
      }
    );

  it('onSelectSystemNameCode - deselect a system nameCode', () => {
    const testIndex = unselectIndex;
    spyOn(component as any, 'setUserInputs');
    spyOn(component as any, 'setDisabledStateOnDeleteButtons');

    component.systemNameCodeList = systemNameCodeMock;
    component.onSelectSystemNameCode(testIndex);

    expect((component as any).setUserInputs).toHaveBeenCalledWith(undefined, undefined);
    expect((component as any).setDisabledStateOnDeleteButtons).toHaveBeenCalledTimes(0);
    expect(component.deleteButtonDisabled).toEqual(true);
    expect(component.userInputTitleText).toEqual('systemNameCode');
    expect(component.selectedSystemNameCodeIndex).toEqual(testIndex);
  });

  it('deleteWarningConfirmation - confirmation is false', () => {
    spyOn((component as any).dataManager, 'deleteSystemProperty');

    component.isDeleteWarningVisible = true;
    component.deleteWarningConfirmation(false);

    expect(component.isDeleteWarningVisible).toEqual(false);
    expect((component as any).dataManager.deleteSystemProperty).toHaveBeenCalledTimes(0);
  });

  using
    .cases([[], false], [systemNameCodeMock, false], [[{ name: 'testSystemName1', code: 'testSystemCode1' }], true])
    .it('deleteWarningConfirmation - confirmation is true', (expectedSystemNameCodeList, expectedDeleteButonOnEdit) => {
      spyOn((component as any).dataManager, 'deleteSystemProperty');
      spyOn((component as any).dataManager, 'filterSystemNameCodes').and.returnValue(expectedSystemNameCodeList);
      spyOn(component as any, 'onSelectSystemNameCode');

      component.systemNameCodeList = systemNameCodeMock;
      component.systemTypeList = systemTypeListMock;
      component.disciplineList = disciplineListMock;
      component.selectedSystemTypeIndex = 0;
      component.selectedSystemNameCodeIndex = 0;
      component.selectedDisciplineIndex = 0;
      component.isDeleteWarningVisible = true;

      component.deleteWarningConfirmation(true);

      expect(component.isDeleteWarningVisible).toEqual(false);
      expect((component as any).dataManager.deleteSystemProperty).toHaveBeenCalledTimes(1);
      expect((component as any).dataManager.filterSystemNameCodes).toHaveBeenCalledTimes(1);
      expect((component as any).onSelectSystemNameCode).toHaveBeenCalledWith(unselectIndex);
      expect(component.deleteButtonOnEditDisabled).toEqual(expectedDeleteButonOnEdit);
    });

  using
    .cases([false, 0, true], [true, 1, false])
    .it('cancelWarningConfirmation', (confirmation, expectedCallTimes, expectedSystemNameCodeListDisabled) => {
      spyOn(component as any, 'setUserInputs');
      spyOn(component as any, 'setDisabledStateOnDeleteButtons');
      spyOn(component as any, 'resetInputsTitleAndNameCodeIndex');

      component.systemNameCodeListDisabled = true;

      component.cancelWarningConfirmation(confirmation);

      expect((component as any).setUserInputs).toHaveBeenCalledTimes(expectedCallTimes);
      expect((component as any).setDisabledStateOnDeleteButtons).toHaveBeenCalledTimes(expectedCallTimes);
      expect((component as any).resetInputsTitleAndNameCodeIndex).toHaveBeenCalledTimes(expectedCallTimes);
      expect(component.systemNameCodeListDisabled).toEqual(expectedSystemNameCodeListDisabled);
    });

  it('newButtonClicked', () => {
    spyOn(component as any, 'setUserInputs');
    spyOn(component as any, 'disableDeleteButtonAndNameCodeList');
    spyOn(component as any, 'resetInputsTitleAndNameCodeIndex').and.callThrough();

    component.newButtonClicked();

    expect((component as any).setUserInputs).toHaveBeenCalledWith('', '', false, true, false);
    expect((component as any).disableDeleteButtonAndNameCodeList).toHaveBeenCalledTimes(1);
    expect((component as any).resetInputsTitleAndNameCodeIndex).toHaveBeenCalledWith('newSystemNameCode');
    expect(component.userInputTitleText).toEqual('newSystemNameCode');
  });

  it('deleteButtonClicked', () => {
    component.systemNameCodeList = systemNameCodeMock;
    component.selectedSystemNameCodeIndex = 0;
    component.isDeleteWarningVisible = false;

    component.deleteButtonClicked();

    expect(component.itemToDelete).toEqual(systemNameCodeMock[0].name);
    expect(component.isDeleteWarningVisible).toEqual(true);
  });

  it('saveUserChanges - in New mode', () => {
    const mockListProperty = {
      name: 'testListPropertyName',
      code: 'testListPropertyCode'
    };

    spyOn(component as any, 'setUserInputs');
    spyOn(component as any, 'onSelectSystemNameCode');
    spyOn(component as any, 'setDisabledStateOnDeleteButtons');
    spyOn((component as any).dataManager, 'createSystemProperty');
    spyOn((component as any).dataManager, 'filterSystemNameCodes').and.returnValue(systemNameCodeMock);

    component.systemNameCodeList = systemNameCodeMock;
    component.systemTypeList = systemTypeListMock;
    component.disciplineList = disciplineListMock;
    component.selectedSystemTypeIndex = 0;
    component.selectedSystemNameCodeIndex = 0;
    component.selectedDisciplineIndex = 0;
    component.systemNameCodeListDisabled = true;
    component.selectedSystemNameCodeIndex = unselectIndex;

    component.saveUserChanges(mockListProperty);

    expect((component as any).setUserInputs).toHaveBeenCalledWith(undefined, undefined);
    expect((component as any).setDisabledStateOnDeleteButtons).toHaveBeenCalledWith(false, false);
    expect((component as any).onSelectSystemNameCode).toHaveBeenCalledWith(component.systemNameCodeList.length - 1);
    expect((component as any).dataManager.createSystemProperty).toHaveBeenCalledWith(
      mockListProperty,
      systemTypeListMock[0].key,
      disciplineListMock[0].key
    );
    expect((component as any).dataManager.filterSystemNameCodes).toHaveBeenCalledTimes(1);
    expect(component.systemNameCodeListDisabled).toEqual(false);
  });

  using
    .cases([systemNameCodeMock, false], [[{ name: 'testSystemName1', code: 'testSystemCode1' }], true])
    .it('saveUserChanges - in Edit mode', (expectedSystemNameCodeList, expectedDeleteButtonOnEditValue) => {
      const mockListProperty = {
        name: 'testListPropertyName',
        code: 'testListPropertyCode'
      };

      spyOn(component as any, 'setDisabledStateOnDeleteButtons');
      spyOn((component as any).dataManager, 'updateSystemProperty');
      spyOn((component as any).dataManager, 'filterSystemNameCodes').and.returnValue(expectedSystemNameCodeList);

      component.systemNameCodeList = expectedSystemNameCodeList;
      component.systemTypeList = systemTypeListMock;
      component.disciplineList = disciplineListMock;
      component.selectedSystemTypeIndex = 0;
      component.selectedSystemNameCodeIndex = 0;
      component.selectedDisciplineIndex = 0;
      component.systemNameCodeListDisabled = true;
      component.selectedSystemNameCodeIndex = 0;

      component.saveUserChanges(mockListProperty);

      expect((component as any).setDisabledStateOnDeleteButtons).toHaveBeenCalledWith(false, false);
      expect((component as any).dataManager.updateSystemProperty).toHaveBeenCalledWith(
        expectedSystemNameCodeList[0],
        mockListProperty,
        systemTypeListMock[0].key,
        disciplineListMock[0].key
      );
      expect((component as any).dataManager.filterSystemNameCodes).toHaveBeenCalledTimes(1);
      expect(component.deleteButtonOnEditDisabled).toEqual(expectedDeleteButtonOnEditValue);
    });

  it('saveUserChanges - undefined listProperty', () => {
    const mockListProperty = undefined;

    spyOn(component as any, 'setDisabledStateOnDeleteButtons');

    component.saveUserChanges(mockListProperty);

    expect((component as any).setDisabledStateOnDeleteButtons).toHaveBeenCalledTimes(0);
  });

  it('cancelUserChanges - areChanges is true', () => {
    const areChanges = true;

    component.isCancelWarningVisible = false;
    component.cancelUserChanges(areChanges);

    expect(component.isCancelWarningVisible).toEqual(true);
  });

  it('cancelUserChanges - areChanges is false', () => {
    const areChanges = false;

    spyOn(component as any, 'setUserInputs');
    spyOn(component as any, 'setDisabledStateOnDeleteButtons');
    spyOn(component as any, 'resetInputsTitleAndNameCodeIndex').and.callThrough();

    component.systemNameCodeListDisabled = true;
    component.cancelUserChanges(areChanges);

    expect((component as any).setUserInputs).toHaveBeenCalledWith(undefined, undefined);
    expect((component as any).setDisabledStateOnDeleteButtons).toHaveBeenCalledWith(true, true);
    expect((component as any).resetInputsTitleAndNameCodeIndex).toHaveBeenCalledWith('systemNameCode');
    expect(component.userInputTitleText).toEqual('systemNameCode');
    expect(component.systemNameCodeListDisabled).toEqual(false);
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

  it('test set user inputs default values', () => {
    const testSystemName = 'testSystemName';
    const testSystemCode = 'testSystemCode';

    (component as any).setUserInputs(testSystemName, testSystemCode);
    expect(component.userInputSystemName).toEqual(testSystemName);
    expect(component.userInputSystemCode).toEqual(testSystemCode);
    expect(component.userInputFieldsDisabled).toEqual(true);
    expect(component.userInputButtonsVisible).toEqual(false);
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

  it('test disable delete button and Name-Code list default values', () => {
    (component as any).disableDeleteButtonAndNameCodeList();

    expect(component.deleteButtonDisabled).toEqual(true);
    expect(component.systemNameCodeListDisabled).toEqual(true);
  });

  it('test inputs title and index reset', () => {
    const testTitle = 'Title for test';

    (component as any).resetInputsTitleAndNameCodeIndex(testTitle);

    expect(component.userInputTitleText).toEqual(testTitle);
    expect(component.selectedSystemNameCodeIndex).toEqual(-1);
  });

  using
    .cases(
      [
        undefined,
        'Cool water',
        'Cool water',
        SortingCriteria.Ascending
      ],
      [
        [[]],
        'Cool water',
        'Cool water',
        SortingCriteria.Ascending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListAscending,
        'Cool water',
        'Cool water 3',
        SortingCriteria.Ascending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListDescending,
        'Cool water',
        'Cool water 3',
        SortingCriteria.Descending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListAscending,
        'Awesome system',
        'Awesome system 3',
        SortingCriteria.Ascending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListDescending,
        'Awesome system',
        'Awesome system 3',
        SortingCriteria.Descending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListAscending,
        'Condensation pressure',
        'Condensation pressure',
        SortingCriteria.Ascending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListDescending,
        'Condensation pressure',
        'Condensation pressure',
        SortingCriteria.Descending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListAscending,
        'Condensation pressure 2 2',
        'Condensation pressure 2 2',
        SortingCriteria.Ascending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListAscending,
        'Condensation pressure 2',
        'Condensation pressure 3',
        SortingCriteria.Ascending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListAscending,
        'hot water 120',
        'hot water 120',
        SortingCriteria.Ascending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListAscending,
        'New name 3',
        'New name 3',
        SortingCriteria.Ascending
      ],
      [
        SystemManagerComponentMocks.testUniqueSystemNameCodeListAscending,
        'New name',
        'New name',
        SortingCriteria.Ascending
      ]
    )
    .it(
      'test unique system name & indexing feature',
      (
        systemNameCodeList: [],
        initialListPropertyName: string,
        expectedListPropertyName: string,
        sortListsCriteria: SortingCriteria
      ) => {
        component.sortListsProperty = 'name';
        component.sortListsCriteria = sortListsCriteria;
        component.systemNameCodeList = systemNameCodeList;
        const initialListProperty: ListProperty = { name: initialListPropertyName, code: 'code' };
        console.log(systemNameCodeList);
        console.log(initialListProperty);

        console.log(`Before: ${initialListProperty.name}`);
        (component as any).setUniqueSystemName(initialListProperty);
        console.log(`After: ${initialListProperty.name}`);

        expect(initialListProperty.name).toEqual(expectedListPropertyName);
      }
    );
});

describe('SystemManagerShellComponent - IT', () => {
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
        },
        { provide: ReceiveMessageHandler, useClass: ReceiveMessageHandlerMock },
        { provide: SystemManagerRequestController, useClass: SystemManagerRequestControllerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SystemManagerShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('Should check the initial state of components in page', async () => {
    await fixture.whenRenderingDone();

    const getButton = (buttonText: string) =>
      fixture.debugElement.queryAll(By.css('.btn')).find(element => element.nativeElement.innerText === buttonText);
    const systemTypePlaceholder = fixture.debugElement
      .queryAll(By.css('.empty-list-placeholder'))
      .find(element => element.nativeElement.innerText === 'en.noSystemType');
    const systemNameCodePlaceholder = fixture.debugElement
      .queryAll(By.css('.empty-list-placeholder'))
      .find(element => element.nativeElement.innerText === 'en.noSystemNameCode');
    const disciplineArea = fixture.debugElement.queryAll(By.css('.discipline-list-area'))
      ? fixture.debugElement.queryAll(By.css('.discipline-list-area'))[0]
      : undefined;
    const preselectedDicipline = disciplineArea ? disciplineArea.queryAll(By.css('.selected')) : undefined;
    const nameInput = fixture.debugElement.query(By.css('#system-name-input'));
    const codeInput = fixture.debugElement.query(By.css('#system-code-input'));
    const closeButton = getButton('en.close');
    const newButton = getButton('en.new');
    const deleteButton = getButton('en.delete');
    const saveButton = getButton('en.save');
    const cancelButton = getButton('en.cancel');

    expect(closeButton.nativeElement.disabled).toBe(false);
    expect(deleteButton.nativeElement.disabled).toBe(true);
    expect(newButton.nativeElement.disabled).toBe(true);
    expect(nameInput.nativeElement.disabled).toBe(true);
    expect(codeInput.nativeElement.disabled).toBe(true);
    expect(preselectedDicipline).not.toBe(undefined);
    expect(systemTypePlaceholder).toBe(undefined);
    expect(systemNameCodePlaceholder).not.toBe(undefined);
    expect(saveButton).toBe(undefined);
    expect(cancelButton).toBe(undefined);
  });

  it('Should check the existence of components in page', async () => {
    const listsComponents = fixture.debugElement.queryAll(By.css('.single-option-list'));
    const inputComponent = fixture.debugElement.queryAll(By.css('.input-form'));

    expect(listsComponents.length).toBe(3);
    expect(inputComponent.length).toBe(1);
  });
});
