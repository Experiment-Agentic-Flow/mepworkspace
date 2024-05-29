/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { DxAccordionComponent, DxTemplateDirective } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef, EventEmitter, ViewContainerRef } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { ElectricalToolbeltComponent } from '../tool-belt/electrical-toolbelt.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateElementComponent } from '../rotate-element/rotate-element.component';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { SysqueAlertComponent } from '../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { APP_SHELL_FACADE_TOKEN } from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/app-shell-facade-interface';
import { BehaviorSubject, of } from 'rxjs';
import { GlobalConstants } from '../constants/global-constants';
import { DownloadFamiliesReturnCodes } from '../models/download-families-return-codes';
import { ElectricalSettingsReturnCodes } from '../models/electrical-settings-return-codes';
import { RotateElementReturnCodes } from '../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import { ShiftSegmentReturnCodes } from '../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';
import { WorksharingService } from 'libs/sysque/toolbelt/utils/src/lib/sysque-worksharing/sysque-worksharing.service';

describe('AppShellComponent', () => {
  let component: AppShellComponent;
  let fixture: ComponentFixture<AppShellComponent>;
  let facade: IToolbeltFacade;
  facade = {} as IToolbeltFacade;
  facade.sendPopupRoutingAction = jest.fn();
  facade.sendRequest = jest.fn();
  facade.getProcessStatus = jest.fn();
  facade.selectProcessFitting = jest.fn().mockReturnValue(of({ value: false }));
  facade.getLocalStorage = jest.fn().mockReturnValue(of({}));
  facade.updateLocalStorage = jest.fn();
  facade.updateOnlyFitting = jest.fn();
  const appShellFacade = {
    updateStorage: jest.fn(),
    initializeData: jest.fn(),
    selectToolBeltItems: jest.fn().mockReturnValue(of([])),
    selectSystemInfo: jest.fn().mockReturnValue(of([])),
    selectAddFittingMode: jest.fn().mockReturnValue(of([])),
    selectShowAddFittingResultPanel: jest.fn().mockReturnValue(of([])),
    selectSysquePopup: jest.fn().mockReturnValue(of([])),
    getStorage: jest.fn().mockReturnValue('Please select at least one CableTray.'),
    onDoneAction: jest.fn(),
    dispatchShowSysquePopupAction: jest.fn(),
    checkIfMissingFamilies: jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download),
    downloadMissingFamilies: jest.fn().mockReturnValue(true),
    checkInvalidShortcuts: jest.fn().mockReturnValue(ElectricalSettingsReturnCodes.Success),
    sendPopupRoutingAction: jest.fn(),
  };

  let mockWorksharingService = <WorksharingService>(<unknown>{
    worksharingInProgress$: of(true),
    worksharingSyncNecessary$: of(true),
    defaultTypeNotFoundForDuplicate$: of(true),
  });
  let mockChangeDetectorRef = <ChangeDetectorRef>(<unknown>{
    detectChanges: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AppShellComponent,
        ElectricalToolbeltComponent,
        SwitchWithLabelVComponent,
        ShiftSegmentComponent,
        RotateElementComponent,
        DxAccordionComponent,
        DxTemplateDirective,
        SysquePopupAdDirective,
        SysqueAlertComponent,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({}),
        { provide: TOOLBELT_FACADE_TOKEN, useValue: facade },
        { provide: APP_SHELL_FACADE_TOKEN, useValue: appShellFacade },
        { provide: WorksharingService, useValue: mockWorksharingService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call ngAfterViewInit', () => {
    const spy1 = jest.spyOn(component, 'ngAfterViewInit');
    const spy2 = jest.spyOn(component, 'checkIfMissingFamilies');

    component.ngAfterViewInit();

    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
  });

  it('should dispatch Initialize Data', () => {
    const spy = jest.spyOn(component.facade, 'initializeData');
    component.ngOnInit();
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
    expect(component.toolBeltItems$).toBeTruthy();
    expect(component.selectSysquePopup$).toBeTruthy();
  });

  it('OnInit should  resolve resolvePopupVisibility', () => {
    component.resolvePopupVisibility = jest.fn();
    const spy = jest.spyOn(component, 'resolvePopupVisibility');
    component.ngOnInit();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('OnInit should not resolve resolvePopupVisibility', () => {
    component.adPopupDirective = <SysquePopupAdDirective>{};
    component.adPopupDirective.viewContainerRef = <ViewContainerRef>{};
    component.adPopupDirective.viewContainerRef.clear = jest.fn();

    component.adPopupDirective.viewContainerRef.createComponent = jest
      .fn()
      .mockReturnValue({ instance: { close: new EventEmitter() } });

    component.resolvePopupVisibility(new SysquePopupConfig());
    expect(component.config).toBeTruthy();
  });

  it('should update isWorksharingSyncInProgress to true and call detectChanges when worksharingInProgress$ emits true', () => {
    // Act
    component.ngOnInit();

    // Assert
    expect(component.isWorksharingSyncInProgress).toBe(true);
    expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
  });

  it('should update isWorksharingSyncNecessary to true and call detectChanges when worksharingSyncNecessary$ emits true', () => {
    // Act
    component.ngOnInit();

    // Assert
    expect(component.dialogTitle).toBe(GlobalConstants.WorksharingSyncNecessaryTitle);
    expect(component.dialogBody).toBe(GlobalConstants.WorksharingSyncNecessaryBody);
    expect(component.isWorksharingSyncNecessary).toBe(true);
    expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
  });

  it('should update isDuplicateTypeNotFound to true and call detectChanges when defaultTypeNotFoundForDuplicate$ emits true', () => {
    // Act
    component.ngOnInit();

    // Assert
    expect(component.dialogTitle).toBe(GlobalConstants.DuplicationDefaultTypeNotFoundTitle);
    expect(component.dialogBody).toBe(GlobalConstants.DuplicationDefaultTypeNotFoundBody);
    expect(component.isDuplicateTypeNotFound).toBe(true);
    expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
  });

  it('should set processEnabled, alertType, alertName, and alertMessage when emitProcessEnable is called', () => {
    component.emitProcessEnable(true);
    expect(component.processEnabled).toBe(true);
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.alertName).toBe(GlobalConstants.ProcessEnabledTitle);
    expect(component.alertMessage).toBe(GlobalConstants.ProcessEnabledStop);
  });

  it('should set elementMovementDialog and showElementMovement when emitRotateElementReturnCode is called with AssemblySelected', () => {
    component.emitRotateElementReturnCode(RotateElementReturnCodes.AssemblySelected);
    expect(component.elementMovementDialog).toBe(GlobalConstants.AssemblySelected);
    expect(component.showElementMovement).toBe(true);
  });

  it('should set elementMovementDialog and showElementMovement when emitRotateElementReturnCode is called with IncorrectStructure', () => {
    component.emitRotateElementReturnCode(RotateElementReturnCodes.IncorrectStructure);
    expect(component.elementMovementDialog).toBe(GlobalConstants.RotateElementIncorrectStructure);
    expect(component.showElementMovement).toBe(true);
  });

  it('should set elementMovementDialog and showElementMovement when emitRotateElementReturnCode is called with InvalidSelection', () => {
    component.emitRotateElementReturnCode(RotateElementReturnCodes.InvalidSelection);
    expect(component.elementMovementDialog).toBe(GlobalConstants.RotateElementInvalidSelection);
    expect(component.showElementMovement).toBe(true);
  });

  it('should set elementMovementDialog and showElementMovement when emitShiftElementReturnCode is called with AssemblySelected', () => {
    component.emitShiftElementReturnCode(ShiftSegmentReturnCodes.AssemblySelected);
    expect(component.elementMovementDialog).toBe(GlobalConstants.AssemblySelected);
    expect(component.showElementMovement).toBe(true);
  });

  it('should set elementMovementDialog and showElementMovement when emitShiftElementReturnCode is called with FieldFabSelected', () => {
    component.emitShiftElementReturnCode(ShiftSegmentReturnCodes.FieldFabSelected);
    expect(component.elementMovementDialog).toBe(GlobalConstants.ShiftElementFieldFabSelected);
    expect(component.showElementMovement).toBe(true);
  });

  it('should call onDoneAction on onDoneClick call', () => {
    const onDoneActionSpy = jest.spyOn(appShellFacade, 'onDoneAction');

    component.onDoneClick();

    expect(onDoneActionSpy).toHaveBeenCalled();
  });

  it('should set areMissing to true and isError to false on checkIfMissingFamilies when families are missing', () => {
    const spy = jest
      .spyOn(component.facade, 'checkIfMissingFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.Download);

    component.checkIfMissingFamilies();

    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
    expect(component.areMissing).toBe(true);
    expect(component.isError).toBe(false);
  });

  it('should call checkIfMissingFamilies return error', () => {
    const spy = jest
      .spyOn(component.facade, 'checkIfMissingFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.Error);

    component.checkIfMissingFamilies();

    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
    expect(component.dialogBody).toBe('Unable to download missing families... Please contact administrator');
    expect(component.dialogTitle).toBe('Unable to download missing families');
  });

  it('should set isLoading, showClose, alertType, alertMessage, and downloadProgress on onYesClick', fakeAsync(() => {
    const spy = jest
      .spyOn(component.facade, 'checkIfMissingFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.Download);

    component.checkIfMissingFamilies();
    component.onYesClick();

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
    expect(component.isLoading).toBe(true);
    expect(component.showClose).toBe(false);
    expect(component.alertMessage).toBe('<strong>Downloading</strong>  missing families');
  }));

  it('should set isLoading to false on onNoClick', () => {
    const spy = jest
      .spyOn(appShellFacade, 'checkInvalidShortcuts')
      .mockReturnValue(of(ElectricalSettingsReturnCodes.Success));
    component.onNoClick();

    fixture.detectChanges();

    expect(component.isLoading).toBe(false);
    expect(component.areMissing).toBe(false);
    expect(spy).toHaveBeenCalled();
  });

  it('should set isInvalidShortcut to true and set dialogTitle and dialogBody when checkInvalidShortcuts returns InvalidShortcutsOpening', (done) => {
    appShellFacade.checkInvalidShortcuts.mockReturnValue(of(ElectricalSettingsReturnCodes.InvalidShortcutsOpening));
    component.checkInvalidShortcuts();
    expect(component.isInvalidShortcut).toBe(true);
    expect(component.dialogTitle).toBe('Invalid shortcut');
    expect(component.dialogBody).toBe("Please re-assign Menu's shortkeys.");
    done();
  });

  it('should call sendPopupRoutingAction with correct parameters and set isInvalidShortcut to false when openElectricalSettings is called', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    sysquePopupConfig.width = 770;
    sysquePopupConfig.height = 650;
    component.openElectricalSettings();

    expect(appShellFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.ELECTRICAL_SETTINGS_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
    expect(component.isInvalidShortcut).toBe(false);
  });

  it('should hide the message popup and clear the storage and dialog properties on okClick', () => {
    // Arrange
    component.msgPopupVisible = true;
    component.dialogTitle = 'Some title';
    component.dialogBody = 'Some content';

    // Act
    component.okClick();

    // Assert
    expect(component.msgPopupVisible).toBe(false);
    expect(component.facade.updateStorage).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, '');
    expect(component.facade.updateStorage).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, '');
    expect(component.dialogTitle).toBe('');
    expect(component.dialogBody).toBe('');
  });

  it('should hide the message popup and clear the dialog properties on okClickDuplicate', () => {
    // Arrange
    component.isDuplicateTypeNotFound = true;
    component.dialogTitle = 'Title';
    component.dialogBody = 'Body';

    // Act
    component.okClickDuplicate();

    // Assert
    expect(component.isDuplicateTypeNotFound).toBe(false);
    expect(component.dialogTitle).toBe('');
    expect(component.dialogBody).toBe('');
  });

  it('should hide the message popup and clear the dialog properties on okClickWorksharingSync', () => {
    // Arrange
    component.isWorksharingSyncNecessary = true;
    component.dialogTitle = 'Title';
    component.dialogBody = 'Body';

    // Act
    component.okClickWorksharingSync();

    // Assert
    expect(component.isWorksharingSyncNecessary).toBe(false);
    expect(component.dialogTitle).toBe('');
    expect(component.dialogBody).toBe('');
  });
});
