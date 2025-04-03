/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, EventEmitter, ViewContainerRef } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { SystemPanelFrameModule } from '../components/system-panel-frame';
import { SysqueAlertModule } from '../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxPopupModule, DxProgressBarModule } from 'devextreme-angular';
import { ElectricalToolbeltModule } from '../tool-belt/electrical-toolbelt.module';
import { SysqueProgressBarModule } from '../../../../../shared/ui/src/lib/components/sysque-progress-bar';
import { AcrylicSurfaceModule } from '../acrylic-surface';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { APP_SHELL_FACADE_TOKEN } from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/app-shell-facade-interface';
import { EMPTY, of } from 'rxjs';
import { GlobalConstants } from '../constants/global-constants';
import { DownloadFamiliesReturnCodes } from '../models/download-families-return-codes';
import { ElectricalSettingsReturnCodes } from '../models/electrical-settings-return-codes';
import { RotateElementReturnCodes } from '../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { ShiftSegmentReturnCodes } from '../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';
import { ImageDescriptionType } from '../../../../../shared/ui/src/lib/enums/image-description-type';
import { Item } from '../../../../data-access/src/lib/domain/item';
import { PastedItemsInfo } from '../models/pasted-items-info';
import { SysQueCopyPasteService } from '../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { WorksharingService } from '../../../../utils/src/lib/sysque-worksharing/sysque-worksharing.service';
import { ProcessingService } from '../../../../utils/src/lib/sysque-processing/sysque-processing.service';
import { DockableMessagesService } from '../../../../utils/src/lib/sysque-dockable-messages/sysque-dockable-messages.service';
import { CommonModule } from '@angular/common';
import { MockModule } from 'ng-mocks';
import { AcrylicSurfaceService } from '../acrylic-surface/acrylic-surface.service';
import { PanelCircuitDataReturnCodes } from '../models/panel-circuit-data-return-codes';
import { ConvertOptionReturnCodes } from '../models/place-coupling-return-codes';
import { AlertStatus } from '../../../../../shared/ui/src/lib/components/alert/alert-types';
import { SysqueElectricalState } from '../models/sysque-electrical-state';

describe('AppShellComponent', () => {
  let component: AppShellComponent;
  let fixture: ComponentFixture<AppShellComponent>;
  let facade: IToolbeltFacade;
  let cd: { detectChanges: jest.Mock };
  let copyPasteService = new SysQueCopyPasteService();
  facade = {} as IToolbeltFacade;
  facade.sendPopupRoutingAction = jest.fn();
  facade.getProcessStatus = jest.fn();
  facade.selectProcessFitting = jest.fn().mockReturnValue(of({ value: false }));
  facade.getLocalStorage = jest.fn().mockReturnValue(of({}));
  facade.updateLocalStorage = jest.fn();
  facade.updateOnlyFitting = jest.fn();
  copyPasteService.setDuplicateItemsList = jest.fn();
  const appShellFacade = {
    updateStorage: jest.fn(),
    initializeData: jest.fn(),
    selectToolBeltItems: jest.fn().mockReturnValue(of([])),
    selectSystemInfo: jest.fn().mockReturnValue(of([])),
    selectAddFittingMode: jest.fn().mockReturnValue(of([])),
    selectShowAddFittingResultPanel: jest.fn().mockReturnValue(of([])),
    selectSysquePopup: jest.fn().mockReturnValue(of([])),
    getStorage: jest.fn().mockReturnValue('Please select at least one CableTray.'),
    getLocalStorage: jest.fn().mockReturnValue(new SysqueElectricalState()),
    onDoneAction: jest.fn(),
    dispatchShowSysquePopupAction: jest.fn(),
    checkIfMissingFamilies: jest.fn().mockReturnValue(of(DownloadFamiliesReturnCodes.Download)),
    downloadMissingFamilies: jest.fn().mockReturnValue(true),
    checkInvalidShortcuts: jest.fn().mockReturnValue(ElectricalSettingsReturnCodes.Success),
    sendPopupRoutingAction: jest.fn(),
    updateLocalStorage: jest.fn(),
    getExistingFittings: jest.fn(),
    updateGenericFittings: jest.fn().mockReturnValue(of(DownloadFamiliesReturnCodes.Error))
  };

  const item1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description Type',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceTypeColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isDisabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorHangerRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: true,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offsetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: ''
  };

  let acrylicSurfaceService = <AcrylicSurfaceService>(<unknown>{
    hide: jest.fn(),
  });

  let mockWorksharingService = <WorksharingService>(<unknown>{
    get worksharingInProgress$() {
      return EMPTY;
    },
    setWorksharingInProgress: jest.fn(),
    setWorksharingSyncNecessary: jest.fn(),
    setDefaultTypeNotFoundForDuplicate: jest.fn(),
    get worksharingSyncNecessary$() {
      return EMPTY;
    },
    get defaultTypeNotFoundForDuplicate$() {
      return EMPTY;
    },
  });

  let mockProcessingService = <ProcessingService>(<unknown>{
    get initializeProcessing$() {
      return EMPTY;
    },
    setInitializeProcessing: jest.fn(),
    get processingWorksharingNoAccess$() {
      return EMPTY;
    },
    setProcessingWorksharingNoAccess: jest.fn(),
    get processingNoActiveDocument$() {
      return EMPTY;
    },
    setProcessingNoActiveDocument: jest.fn(),
    get processingCableTrayFittings$() {
      return EMPTY;
    },
    setProcessingCableTrayFittings: jest.fn(),
    get processingCableTrays$() {
      return EMPTY;
    },
    setProcessingCableTrays: jest.fn(),
    get processingConduitFittings$() {
      return EMPTY;
    },
    setProcessingConduitFittings: jest.fn(),
    get processingConduits$() {
      return EMPTY;
    },
    setProcessingConduits: jest.fn(),
    get processingFieldFabConduits$() {
      return EMPTY;
    },
    setProcessingFieldFabConduits: jest.fn(),
    get processingExtendTrimError$() {
      return EMPTY;
    },
    setProcessingFabConduitsConnectivity: jest.fn(),
    get processingFabConduitsConnectivity$() {
      return EMPTY;
    },
    setProcessingTakeOffFittings: jest.fn(),
    get processingTakeOffFittings$() {
      return EMPTY;
    },
    setProcessingExtendTrimError: jest.fn(),
    get processingConduitRunsBendAngleError$() {
      return EMPTY;
    },
    setProcessingConduitRunsBendAngleError: jest.fn(),
    get processingConduitRunsAngleError$() {
      return EMPTY;
    },
    setProcessingConduitRunsAngleError: jest.fn(),
  });

  let mockDockableMessagesService = <DockableMessagesService>(<unknown>{
    get selectionMismatchCodeChecking$() {
      return EMPTY;
    },
    setSelectionMismatchCodeChecking: jest.fn(),
    get invalidSelection$() {
      return EMPTY;
    },
    setInvalidSelection: jest.fn(),
    get structureSelectionMissing$() {
      return EMPTY;
    },
    setStructureSelectionMissing: jest.fn(),
    get selectionMismatchConduits$() {
      return EMPTY;
    },
    setSelectionMismatchConduits: jest.fn(),
    get specificationMissing$() {
      return EMPTY;
    },
    setSpecificationMissing: jest.fn(),
    get selectionMismatchEquipment$() {
      return EMPTY;
    },
    setSelectionMismatchEquipment: jest.fn(),
    get familyNotExists$() {
      return EMPTY;
    },
    setFamilyNotExists: jest.fn(),
    get wireFillSpecInformationNotAvailable$() {
      return EMPTY;
    },
    setWireFillSpecInformationNotAvailable: jest.fn(),
    get commentsOrConduitIdMissing$() {
      return EMPTY;
    },
    setCommentsOrConduitIdMissing: jest.fn(),
    get conduitSelectionNominalSize$() {
      return EMPTY;
    },
    setConduitFillExceeds40PercentCheckingOrNotError: jest.fn(),
    get conduitFillExceeds40PercentCheckingOrNotError$() {
      return EMPTY;
    },
    setUnableToProcessFittingsError: jest.fn(),
    get unableToProcessFittingsError$() {
      return EMPTY;
    },
    setConduitSelectionNominalSize: jest.fn(),
    get systemSelectionRequired$() {
      return EMPTY;
    },
    setSystemSelectionRequired: jest.fn(),
    get fittingsOrStraightsSelectionRequired$() {
      return EMPTY;
    },
    setFittingsOrStraightsSelectionRequired: jest.fn(),
    get codeCheckingExceedingMaximumAngle$() {
      return EMPTY;
    },
    setCodeCheckingExceedingMaximumAngle: jest.fn(),
    get processingApplySystemData$() {
      return EMPTY;
    },
    setProcessingApplySystemData: jest.fn(),
    get updatingNominalSizeStatus$() {
      return EMPTY;
    },
    setUpdatingNominalSizeStatus: jest.fn(),
    get updatingExtendedDataStatus$() {
      return EMPTY;
    },
    setUpdatingExtendedDataStatus: jest.fn(),
  });

  beforeEach(async () => {
    cd = { detectChanges: jest.fn() };

    await TestBed.configureTestingModule({
      declarations: [AppShellComponent],
      imports: [
        CommonModule,
        MockModule(SystemPanelFrameModule),
        MockModule(SysqueAlertModule),
        MockModule(DxProgressBarModule),
        MockModule(DxPopupModule),
        MockModule(ElectricalToolbeltModule),
        MockModule(SysqueProgressBarModule),
        MockModule(AcrylicSurfaceModule),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({}),
        { provide: TOOLBELT_FACADE_TOKEN, useValue: facade },
        { provide: APP_SHELL_FACADE_TOKEN, useValue: appShellFacade },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
        { provide: WorksharingService, useValue: mockWorksharingService },
        { provide: ProcessingService, useValue: mockProcessingService },
        { provide: DockableMessagesService, useValue: mockDockableMessagesService },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        { provide: ChangeDetectorRef, useValue: cd }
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

  it('it should return SELECTION_MISMATCH_EQUIPMENT', () => {
    component.isSelectionMismatchEquipment = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.SELECTION_MISMATCH_EQUIPMENT);
  });

  it('it should return FAMILY_NOT_EXISTS', () => {
    component.isFamilyNotExists = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.FAMILY_NOT_EXISTS);
  });

  it('it should return WIRE_FILL_SPEC_INFORMATION_NOT_AVAILABLE', () => {
    component.isWireFillSpecInformationNotAvailable = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.WIRE_FILL_SPEC_INFORMATION_NOT_AVAILABLE);
  });

  it('it should return COMMENTS_OR_CONDUIT_ID_MISSING', () => {
    component.isCommentsOrConduitIdMissing = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.COMMENTS_OR_CONDUIT_ID_MISSING);
  });

  it('it should return CODE_CHECKING_EXCEEDING_MAXIMUM_ANGLE', () => {
    component.isCodeCheckingExceedingMaximumAngle = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.CODE_CHECKING_EXCEEDING_MAXIMUM_ANGLE);
  });

  it('it should return SPECIFICATION_MISSING', () => {
    component.isSpecificationMissing = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.SPECIFICATION_MISSING);
  });

  it('it should return SELECTION_MISMATCH_CONDUITS', () => {
    component.isSelectionMismatchConduits = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.SELECTION_MISMATCH_CONDUITS);
  });

  it('it should return SELECTION_MISMATCH_CABLETRAY', () => {
    component.isSelectionMismatchCableTray = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.SELECTION_MISMATCH_CABLETRAY);
  });

  it('it should return INVALID_SELECTION', () => {
    component.isInvalidSelection = true;
    const result = component.getPopupMessageType();
    expect(result).toEqual(GlobalConstants.INVALID_SELECTION);
  });
  
  it('should update isWorksharingSyncInProgress to true when worksharingInProgress$ emits true', () => {
    // Arrange
    const mockWorksharingService = TestBed.inject(WorksharingService);
    Object.defineProperty(mockWorksharingService, 'worksharingInProgress$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isWorksharingSyncInProgress).toBe(true);
    expect(component.progressBarBody).toBe(GlobalConstants.WorksharingProgressBody);
    expect(component.progressBarTitle).toBe(GlobalConstants.WorksharingProgressTitle);
  });

  it('should not update isWorksharingSyncInProgress when worksharingInProgress$ emits false', () => {
    // Arrange
    const mockWorksharingService = TestBed.inject(WorksharingService);
    Object.defineProperty(mockWorksharingService, 'worksharingInProgress$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isWorksharingSyncInProgress).toBe(false);
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update isWorksharingSyncNecessary to true when worksharingSyncNecessary$ emits true', () => {
    // Arrange
    const mockWorksharingService = TestBed.inject(WorksharingService);
    Object.defineProperty(mockWorksharingService, 'worksharingSyncNecessary$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isWorksharingSyncNecessary).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.WorksharingSyncNecessaryTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.WorksharingSyncNecessaryBody);
  });

  it('should not update isWorksharingSyncNecessary when worksharingSyncNecessary$ emits false', () => {
    // Arrange
    const mockWorksharingService = TestBed.inject(WorksharingService);
    Object.defineProperty(mockWorksharingService, 'worksharingSyncNecessary$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isWorksharingSyncNecessary).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isDuplicateTypeNotFound to true when defaultTypeNotFoundForDuplicate$ emits true', () => {
    // Arrange
    const mockWorksharingService = TestBed.inject(WorksharingService);
    Object.defineProperty(mockWorksharingService, 'defaultTypeNotFoundForDuplicate$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isDuplicateTypeNotFound).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.DuplicationDefaultTypeNotFoundTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.DuplicationDefaultTypeNotFoundBody);
  });

  it('should not update isDuplicateTypeNotFound when defaultTypeNotFoundForDuplicate$ emits false', () => {
    // Arrange
    const mockWorksharingService = TestBed.inject(WorksharingService);
    Object.defineProperty(mockWorksharingService, 'defaultTypeNotFoundForDuplicate$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isDuplicateTypeNotFound).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isProgressBarVisible to true when initializeProcessing$ emits true', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'initializeProcessing$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProgressBarVisible).toBe(true);
    expect(component.progressBarBody).toBe(GlobalConstants.ProcessingStartBody);
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should not update isProgressBarVisible when initializeProcessing$ emits false', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'initializeProcessing$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProgressBarVisible).toBe(false);
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update isProcessingNoAccess to true when processingWorksharingNoAccess$ emits true', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingWorksharingNoAccess$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProcessingNoAccess).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ProcessingWorksharingNoAccessTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.ProcessingWorksharingNoAccessBody);
  });

  it('should not update isProcessingNoAccess when processingWorksharingNoAccess$ emits false', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingWorksharingNoAccess$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProcessingNoAccess).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isProcessingNoActiveDocument to true when processingNoActiveDocument$ emits true', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingNoActiveDocument$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProcessingNoActiveDocument).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ProcessingNoActiveDocumentTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.ProcessingNoActiveDocumentBody);
  });

  it('should not update isProcessingNoActiveDocument when processingNoActiveDocument$ emits false', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingNoActiveDocument$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProcessingNoActiveDocument).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isProcessingExtendTrimError to true when processingExtendTrimError$ emits true', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingExtendTrimError$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProcessingExtendTrimError).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ProcessingExtendTrimErrorTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.ProcessingExtendTrimErrorBody);
  });

  it('should not update isProcessingExtendTrimError when processingExtendTrimError$ emits false', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingExtendTrimError$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProcessingExtendTrimError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isProcessingConduitRunsBendAngleError to true when processingConduitRunsBendAngleError$ emits true', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduitRunsBendAngleError$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProcessingConduitRunsBendAngleError).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ProcessingConduitRunsBendAngleErrorTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.ProcessingConduitRunsBendAngleErrorBody);
  });

  it('should not update isProcessingConduitRunsBendAngleError when processingConduitRunsBendAngleError$ emits false', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduitRunsBendAngleError$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isProcessingConduitRunsBendAngleError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should call okClickPopupMessage and remove item from localStorage when isTetherConfiguration is false', () => {
    component.isTetherConfiguration = false;
    const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem');

    component.onOkClickTetherConfiguration();

    expect(removeItemSpy).toHaveBeenCalledWith(GlobalConstants.SHOW_LINKED_PROJECT_MESSAGE);
    expect(component.isTetherConfiguration).toBe(false);
  });

  it('should only remove item from localStorage and call detectChanges when isTetherConfiguration is true', () => {
    component.isTetherConfiguration = true;
    const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem');
    const okClickPopupMessageSpy = jest.spyOn(component, 'okClickPopupMessage');

    component.onOkClickTetherConfiguration();

    expect(okClickPopupMessageSpy).not.toHaveBeenCalled();
    expect(removeItemSpy).toHaveBeenCalledWith(GlobalConstants.SHOW_LINKED_PROJECT_MESSAGE);
    expect(component.isTetherConfiguration).toBe(false);
  });

  it('should update maxAngle, bendAngle and isProcessingConduitRunsAngleError with correct values when processingConduitRunsAngleError$ emits number greater than 0', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduitRunsAngleError$', {
      get: jest.fn(() => of([2, 3])),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.maxAngle).toBe(2);
    expect(component.bendAngle).toBe(3);
    expect(component.isProcessingConduitRunsAngleError).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ProcessingConduitRunsBendAngleErrorTitle);
    expect(component.popupDialogBody).toBe(
      GlobalConstants.ProcessingConduitRunsAngleErrorBody +
        2 +
        GlobalConstants.ProcessingConduitRunsAngleErrorBodyCurrentRun +
        3 +
        '.'
    );
  });

  it('should not update maxAngle, bendAngle and isProcessingConduitRunsAngleError when processingConduitRunsAngleError$ emits 0 numbers', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduitRunsAngleError$', {
      get: jest.fn(() => of([0, 0])),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.maxAngle).toBe(0);
    expect(component.bendAngle).toBe(0);
    expect(component.isProcessingConduitRunsAngleError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isCodeCheckingExceedingMaximumAngle to true when codeCheckingExceedingMaximumAngle$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'codeCheckingExceedingMaximumAngle$', {
      get: jest.fn(() => of([true, [1, 2]])),
    });
    component.isMaximumAngleExceeded = true;

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(true);
    expect(component.maxAngle).toBe(1);
    expect(component.bendAngle).toBe(2);
    expect(component.isCodeCheckingExceedingMaximumAngle).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ProcessingConduitRunsBendAngleErrorTitle);
    expect(component.popupDialogBody).toBe(
      GlobalConstants.ProcessingConduitRunsAngleErrorBody +
        1 +
        GlobalConstants.ProcessingConduitRunsAngleErrorBodyCurrentRun +
        2 +
        '.'
    );
  });

  it('should not update isCodeCheckingExceedingMaximumAngle when codeCheckingExceedingMaximumAngle$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'codeCheckingExceedingMaximumAngle$', {
      get: jest.fn(() => of([false, [0, 0]])),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(false);
    expect(component.maxAngle).toBe(0);
    expect(component.bendAngle).toBe(0);
    expect(component.isCodeCheckingExceedingMaximumAngle).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isCodeCheckingExceedingMaximumAngle to true when codeCheckingExceedingMaximumAngle$ emits true and isMaximumAngleExceeded emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'codeCheckingExceedingMaximumAngle$', {
      get: jest.fn(() => of([false, [1, 2]])),
    });
    component.isMaximumAngleExceeded = false;

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(false);
    expect(component.maxAngle).toBe(1);
    expect(component.bendAngle).toBe(2);
    expect(component.isCodeCheckingExceedingMaximumAngle).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ProcessingConduitRunsBendAngleErrorTitle);
    expect(component.popupDialogBody).toBe(
      GlobalConstants.ProcessingConduitRunsAngleNotExceededBody +
        1 +
        GlobalConstants.ProcessingConduitRunsAngleErrorBodyCurrentRun +
        2 +
        '.'
    );
  });

  it('should not update isCodeCheckingExceedingMaximumAngle when codeCheckingExceedingMaximumAngle$ and isMaximumAngleExceeded emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'codeCheckingExceedingMaximumAngle$', {
      get: jest.fn(() => of([false, [0, 0]])),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(false);
    expect(component.maxAngle).toBe(0);
    expect(component.bendAngle).toBe(0);
    expect(component.isCodeCheckingExceedingMaximumAngle).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isSelectionMismatchCableTray to true when selectionMismatchCodeChecking$ emits true', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockProcessingService, 'selectionMismatchCodeChecking$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isSelectionMismatchCableTray).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.SelectionMismatchCableTrayTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.SelectionMismatchCableTrayBody);
  });

  it('should not update isSelectionMismatchCableTray when selectionMismatchCodeChecking$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'selectionMismatchCodeChecking$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isSelectionMismatchCableTray).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isInvalidSelection to true when invalidSelection$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'invalidSelection$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isInvalidSelection).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.InvalidSelectionTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.InvalidSelectionBody);
  });

  it('should not update isInvalidSelection when invalidSelection$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'invalidSelection$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isInvalidSelection).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isSelectionMismatchConduits to true when selectionMismatchConduits$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'selectionMismatchConduits$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isSelectionMismatchConduits).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.SelectionMismatchCableTrayTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.SelectionMismatchConduitsBody);
  });

  it('should not update isSelectionMismatchConduits when selectionMismatchConduits$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'selectionMismatchConduits$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isSelectionMismatchConduits).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isSpecificationMissing to true when specificationMissing$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'specificationMissing$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isSpecificationMissing).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.SpecificationMissingTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.SpecificationMissingBody);
  });

  it('should not update isSpecificationMissing when specificationMissing$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'specificationMissing$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isSpecificationMissing).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isSelectionMismatchEquipment to true when selectionMismatchEquipment$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'selectionMismatchEquipment$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isSelectionMismatchEquipment).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.SelectionMismatchCableTrayTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.SelectionMismatchEquipmentBody);
  });

  it('should not update isSelectionMismatchEquipment when selectionMismatchEquipment$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'selectionMismatchEquipment$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isSelectionMismatchEquipment).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isFamilyNotExists to true when familyNotExists$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'familyNotExists$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isFamilyNotExists).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.FamilyNotExistsTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.FamilyNotExistsBody);
  });

  it('should not update isFamilyNotExists when familyNotExists$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'familyNotExists$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isFamilyNotExists).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isWireFillSpecInformationNotAvailable to true when wireFillSpecInformationNotAvailable$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'wireFillSpecInformationNotAvailable$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isWireFillSpecInformationNotAvailable).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.WireFillSpecInformationNotAvailableTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.WireFillSpecInformationNotAvailableBody);
  });

  it('should not update isWireFillSpecInformationNotAvailable when wireFillSpecInformationNotAvailable$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'wireFillSpecInformationNotAvailable$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isWireFillSpecInformationNotAvailable).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isCommentsOrConduitIdMissing to true when commentsOrConduitIdMissing$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'commentsOrConduitIdMissing$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isCommentsOrConduitIdMissing).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.CommentsOrConduitIdMissingTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.CommentsOrConduitIdMissingBody);
  });

  it('should not update isCommentsOrConduitIdMissing when commentsOrConduitIdMissing$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'commentsOrConduitIdMissing$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isCommentsOrConduitIdMissing).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isConduitFillExceeds40PercentCheckingOrNotError to true when conduitFillExceeds40PercentCheckingOrNotError$ emits true and isMaximumAngleExceeded emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'conduitFillExceeds40PercentCheckingOrNotError$', {
      get: jest.fn(() => of([true,true])),
    });
    component.isMaximumAngleExceeded = true;
    component.isNecMaximumFill = true;

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(true);
    expect(component.isNecMaximumFill).toBe(true);
    expect(component.isConduitFillExceeds40PercentCheckingOrNotError).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ConduitFillExceeds40PercentCheckingOrNotErrorTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.ConduitFillExceedsNecMAximumFillBody);
  });

  it('should not update isConduitFillExceeds40PercentCheckingOrNotError when conduitFillExceeds40PercentCheckingOrNotError$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'conduitFillExceeds40PercentCheckingOrNotError$', {
      get: jest.fn(() => of([false,false])),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(false);
    expect(component.isNecMaximumFill).toBe(false);
    expect(component.isConduitFillExceeds40PercentCheckingOrNotError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isConduitFillExceeds40PercentCheckingOrNotError to true when conduitFillExceeds40PercentCheckingOrNotError$ emits true and isMaximumAngleExceeded emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'conduitFillExceeds40PercentCheckingOrNotError$', {
      get: jest.fn(() => of([true,false])),
    });
    component.isMaximumAngleExceeded = true;
    component.isNecMaximumFill = false;

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(true);
    expect(component.isNecMaximumFill).toBe(false);
    expect(component.isConduitFillExceeds40PercentCheckingOrNotError).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ConduitFillExceeds40PercentCheckingOrNotErrorTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.ConduitFillExceeds40PercentCheckingErrorBody);
  });

  it('should not update isConduitFillExceeds40PercentCheckingOrNotError when conduitFillExceeds40PercentCheckingOrNotError$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'conduitFillExceeds40PercentCheckingOrNotError$', {
      get: jest.fn(() => of([false,false])),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(false);
    expect(component.isNecMaximumFill).toBe(false);
    expect(component.isConduitFillExceeds40PercentCheckingOrNotError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isConduitFillExceeds40PercentCheckingOrNotError to true when conduitFillExceeds40PercentCheckingOrNotError$ emits true and isMaximumAngleExceeded emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'conduitFillExceeds40PercentCheckingOrNotError$', {
      get: jest.fn(() => of([false,true])),
    });
    component.isMaximumAngleExceeded = false;
    component.isNecMaximumFill = true;

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(false);
    expect(component.isNecMaximumFill).toBe(true);
    expect(component.isConduitFillExceeds40PercentCheckingOrNotError).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.ConduitFillExceeds40PercentCheckingOrNotErrorTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.ConduitFillNotExceeds40PercentCheckingErrorBody);
  });

  it('should not update isConduitFillExceeds40PercentCheckingOrNotError when conduitFillExceeds40PercentCheckingOrNotError$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'conduitFillExceeds40PercentCheckingOrNotError$', {
      get: jest.fn(() => of([false,false])),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isMaximumAngleExceeded).toBe(false);
    expect(component.isNecMaximumFill).toBe(false);
    expect(component.isConduitFillExceeds40PercentCheckingOrNotError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update isUnableToProcessFittingsError to true when unableToProcessFittingsError$ emits true', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'unableToProcessFittingsError$', {
      get: jest.fn(() => of(true)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isUnableToProcessFittingsError).toBe(true);
    expect(component.popupDialogTitle).toBe(GlobalConstants.UnableToProcessFittingsErrorTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.UnableToProcessFittingsErrorBody);
  });

  it('should not update isUnableToProcessFittingsError when unableToProcessFittingsError$ emits false', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'unableToProcessFittingsError$', {
      get: jest.fn(() => of(false)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.isUnableToProcessFittingsError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should update processingBody when processingCableTrayFittings$ emits a value bigger than 0', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingCableTrayFittings$', {
      get: jest.fn(() => of(2)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(
      GlobalConstants.ProcessingTitle + ' ' + 2 + ' ' + GlobalConstants.ProcessingCableTrayFittings
    );
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should reset processingBody when processingCableTrayFittings$ emits a 0 value', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingCableTrayFittings$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when processingApplySystemData$ emits a value bigger than 0', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'processingApplySystemData$', {
      get: jest.fn(() => of(2)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(2 + ' ' + GlobalConstants.ProcessingElements);
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should reset processingBody when processingApplySystemData$ emits a 0 value', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'processingApplySystemData$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when updatingNominalSizeStatus$ emits a value bigger than 0', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'updatingNominalSizeStatus$', {
      get: jest.fn(() => of(2)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(
      GlobalConstants.UpdatingNominalSizeStatusBody +
        ' ' +
        2 +
        ' ' +
        GlobalConstants.UpdatingNominalSizeStatusBodyElements
    );
    expect(component.progressBarTitle).toBe(GlobalConstants.ApplyNominalSizeTitle);
  });

  it('should reset processingBody when updatingNominalSizeStatus$ emits a 0 value', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'updatingNominalSizeStatus$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when updatingExtendedDataStatus$ emits a value bigger than 0', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'updatingExtendedDataStatus$', {
      get: jest.fn(() => of(2)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(
      GlobalConstants.UpdatingExtendedDataStatusBody +
        ' ' +
        2 +
        ' ' +
        GlobalConstants.UpdatingNominalSizeStatusBodyElements
    );
    expect(component.progressBarTitle).toBe(GlobalConstants.UpdateExtendedDataStatusTitle);
  });

  it('should reset processingBody when updatingExtendedDataStatus$ emits a 0 value', () => {
    // Arrange
    const mockDockableMessagesService = TestBed.inject(DockableMessagesService);
    Object.defineProperty(mockDockableMessagesService, 'updatingExtendedDataStatus$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when processingCableTrays$ emits a value bigger than 0', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingCableTrays$', {
      get: jest.fn(() => of(3)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(
      GlobalConstants.ProcessingTitle + ' ' + 3 + ' ' + GlobalConstants.ProcessingCableTrays
    );
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should reset processingBody when processingCableTrays$ emits a 0 value', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingCableTrays$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when processingConduitFittings$ emits a value bigger than 0', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduitFittings$', {
      get: jest.fn(() => of(2)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(
      GlobalConstants.ProcessingTitle + ' ' + 2 + ' ' + GlobalConstants.ProcessingConduitFittings
    );
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should reset processingBody when processingConduitFittings$ emits a 0 value', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduitFittings$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when processingConduits$ emits a value bigger than 0', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduits$', {
      get: jest.fn(() => of(3)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(
      GlobalConstants.ProcessingTitle + ' ' + 3 + ' ' + GlobalConstants.ProcessingConduits
    );
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should reset processingBody when processingConduits$ emits a 0 value', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduits$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when processingFieldFabConduits$ emits a value bigger than 0', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingFieldFabConduits$', {
      get: jest.fn(() => of(3)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(
      GlobalConstants.ProcessingTitle + ' ' + 3 + ' ' + GlobalConstants.ProcessingFieldFabConduits
    );
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should reset processingBody when processingFieldFabConduits$ emits a 0 value', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingFieldFabConduits$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when processingFabConduitsConnectivity$ emits a value bigger than 0', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingFabConduitsConnectivity$', {
      get: jest.fn(() => of(3)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(3 + ' ' + GlobalConstants.ProcessingFabConduitsConnectivityBody);
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should reset processingBody when processingFabConduitsConnectivity$ emits a 0 value', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingFabConduitsConnectivity$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should update processingBody when processingTakeOffFittings$ emits a value bigger than 0', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingTakeOffFittings$', {
      get: jest.fn(() => of(3)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe(3 + ' ' + GlobalConstants.ProcessingFittings);
    expect(component.progressBarTitle).toBe(GlobalConstants.ProcessingTitle);
  });

  it('should reset processingBody when processingTakeOffFittings$ emits a 0 value', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingTakeOffFittings$', {
      get: jest.fn(() => of(0)),
    });

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Assert
    expect(component.progressBarBody).toBe('');
    expect(component.progressBarTitle).toBe('');
  });

  it('should set processEnabled, alertType, alertName, and alertMessage when emitProcessEnable is called', () => {
    component.emitProcessEnable(true);
    expect(component.processEnabled).toBe(true);
    expect(component.alertType).toBe(AlertStatus.Warning);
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

  it('should set alertMessage to "" when onCloseButtonAlertClicked called', () => {
    component.alertMessage = 'Some warning message';

    component.onCloseButtonAlertClicked();

    expect(component.alertMessage).toBe('');
  });

  it('should set isLoading to false on onDisapprovalClick', () => {
    const spy = jest
      .spyOn(appShellFacade, 'checkInvalidShortcuts')
      .mockReturnValue(of(ElectricalSettingsReturnCodes.Success));
    component.onDisapprovalClick();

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
    component.isAlertShown = true;
    component.isMsgPopupVisible = true;
    component.dialogTitle = 'Some title';
    component.dialogBody = 'Some content';

    // Act
    component.okClick();

    // Assert
    expect(component.alertMessage).toBe('');
    expect(component.isAlertShown).toBeFalsy();
    expect(component.isMsgPopupVisible).toBeFalsy();
    expect(component.facade.updateStorage).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, '');
    expect(component.facade.updateStorage).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, '');
    expect(component.dialogTitle).toBe('');
    expect(component.dialogBody).toBe('');
  });

  it('should set alertMessage, showAlert, and showDialog properties on onPasteError call', () => {
    const event = 'Error message';

    component.onPasteError(event);

    expect(component.alertMessage).toBe('Error message');
    expect(component.showDialog).toBe(false);
  });

  it('should execute paste logic when duplicateListIndex is greater than duplicateItemList length', () => {
    // Arrange
    component.duplicateItemList = [];
    component.duplicateListIndex = 1;
    const executePasteLogicSpy = jest.spyOn(component, 'executePasteLogic');

    // Act
    component.onShowDuplicateError([]);

    // Assert
    expect(executePasteLogicSpy).toHaveBeenCalled();
  });

  it('should update local storage, set duplicateItemList, pasteItems, and replaceAll when duplicateItemList is null', () => {
    // Arrange
    const event: PastedItemsInfo[] = [
      {
        copiedItem: item1,
        isReplace: true,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'someCategory',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    jest.spyOn(component, 'getAlertInfo');
    jest.spyOn(appShellFacade, 'updateLocalStorage');

    // Act
    component.onShowDuplicateError(event);

    // Assert
    expect(component.itemName).toBe(item1.name);
    expect(component.currentItem).toBe(item1);
    expect(component.destSelectedSystem).toBe('destSelectedSystem');
    expect(component.dialogTitle).toBe(GlobalConstants.ReplaceItemTitle);
    expect(component.dialogBody).toBe(GlobalConstants.ReplaceItemContent + item1.name + ' in destSelectedSystem?');
    expect(component.showDialog).toBeTruthy();
    expect(component.duplicateListIndex).toBe(1);
  });

  it('should set showAlert to false and call getAlertInfo when replaceAll is false', () => {
    // Arrange
    const event: PastedItemsInfo[] = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    jest.spyOn(component, 'getAlertInfo');
    jest.spyOn(appShellFacade, 'updateLocalStorage');
    component.replaceAll = false;

    // Act
    component.onShowDuplicateError(event);

    // Assert
    expect(component.getAlertInfo).toHaveBeenCalled();
  });

  it('should set alert info and increment duplicateListIndex on getAlertInfo call', () => {
    // Arrange
    component.duplicateItemList = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    component.duplicateListIndex = 0;

    // Act
    component.getAlertInfo();

    // Assert
    expect(component.itemName).toBe('Test Name');
    expect(component.currentItem).toBe(item1);
    expect(component.destSelectedSystem).toBe('destSelectedSystem');
    expect(component.showDialog).toBe(true);
    expect(component.duplicateListIndex).toBe(1);
  });

  it('should execute paste logic', () => {
    // Arrange
    const mockItem1 = {
      isCancel: false,
      isReplace: false,
      isReplaceAll: false,
      copiedItem: item1,
      srcSystemName: 'System1',
      destSystemName: 'System2',
      category: 'Ladder Cable Tray',
      isDuplicate: false,
      destCategory: 'destCategory',
      isDestCustomContent: 'false',
    };
    const mockItem2 = {
      isCancel: true,
      isReplace: false,
      isReplaceAll: false,
      copiedItem: item1,
      srcSystemName: 'System1',
      destSystemName: 'System2',
      category: 'Ladder Cable Tray',
      isDuplicate: false,
      destCategory: 'destCategory',
      isDestCustomContent: 'false',
    };
    component.duplicateItemList = [mockItem1, mockItem2];
    const spy = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');

    // Act
    component.executePasteLogic();

    // Assert
    expect(component.duplicateItemList).toBeNull();
    expect(component.duplicateListIndex).toBe(0);
    expect(component.replaceAll).toBe(false);
    expect(spy).toHaveBeenCalledWith([mockItem1]);
  });

  it('should set showDialog to false, update isCancel property, and call remove item method on onCancelClick call', () => {
    // Arrange
    component.replaceAll = true;
    const removeItemSpy = jest.spyOn(component, 'onCancelClick');
    component.showDialog = true;
    const viewChild = { removeItem: jest.fn() } as any;
    component.systemPanelFrameComponent = viewChild;
    component.itemName = 'Test Name';
    component.duplicateItemList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const indexToUpdate = 0;

    // Act
    component.onCancelClick();

    // Assert
    expect(component.showDialog).toBe(false);
    expect(component.duplicateItemList[indexToUpdate].isCancel).toBe(true);
    expect(removeItemSpy).toHaveBeenCalled();
    expect(component.replaceAll).toBeFalsy();
  });

  it('should set replaceAll to true on onReplaceAll call', () => {
    // Arrange
    const event = { detail: true };
    component.replaceAll = false;

    // Act
    component.onReplaceAll(event);

    // Assert
    expect(component.replaceAll).toBe(true);
  });

  it('should call updateItemsOnReplaceAllCheck method when replaceAll is true', () => {
    // Arrange
    component.replaceAll = true;
    component.duplicateItemList = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const updateItemsOnReplaceAllCheckSpy = jest.spyOn(component, 'updateItemsOnReplaceAllCheck');
    jest.spyOn(appShellFacade, 'updateLocalStorage');

    // Act
    component.onReplaceClick();

    // Assert
    expect(updateItemsOnReplaceAllCheckSpy).toHaveBeenCalled();
  });

  it('should call updateItemsOnReplaceClick method when replaceAll is false', () => {
    // Arrange
    component.replaceAll = false;
    component.itemName = 'Test Name';
    component.duplicateItemList = [
      {
        isReplace: true,
        isReplaceAll: true,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'category',
        copiedItem: item1,
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const updateItemsOnReplaceClickSpy = jest.spyOn(component, 'updateItemsOnReplaceClick');
    jest.spyOn(component, 'onShowDuplicateError');
    component.duplicateItemList = [
      {
        copiedItem: item1,
        isReplace: true,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'someCategory',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];

    jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(component.duplicateItemList, 'filter');
    jest.spyOn(component, 'getAlertInfo');

    // Act
    component.onReplaceClick();

    // Assert
    expect(updateItemsOnReplaceClickSpy).toHaveBeenCalled();
  });

  it('should update items on replace click', () => {
    // Arrange
    component.showDialog = true;
    component.itemName = 'Test Name';
    component.duplicateItemList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    component.duplicateItemList = [
      {
        copiedItem: item1,
        isReplace: true,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: 'srcSelectedSystem',
        destSystemName: 'destSelectedSystem',
        category: 'someCategory',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const indexToUpdate = 0;
    jest.spyOn(component.duplicateItemList, 'filter');
    const onShowDuplicateErrorSpy = jest.spyOn(component, 'onShowDuplicateError');

    // Act
    component.updateItemsOnReplaceClick();

    // Assert
    expect(component.showDialog).toBe(true);
    expect(component.duplicateItemList[indexToUpdate].isReplace).toBe(true);
    expect(onShowDuplicateErrorSpy).toHaveBeenCalledWith(component.duplicateItemList);
  });

  it('should update items on replaceAll check', () => {
    // Arrange
    component.showDialog = true;
    component.duplicateItemList = [
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
      {
        isReplace: false,
        copiedItem: item1,
        isReplaceAll: false,
        isCancel: false,
        srcSystemName: '',
        destSystemName: '',
        category: '',
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const executePasteLogicSpy = jest.spyOn(component, 'executePasteLogic');
    jest.spyOn(appShellFacade, 'updateLocalStorage');

    // Act
    component.updateItemsOnReplaceAllCheck();

    // Assert
    expect(component.showDialog).toBe(false);
    expect(component.duplicateItemList).toBe(null);
    expect(executePasteLogicSpy).toHaveBeenCalled();
  });

  it('should handle storage event for MSG_TITLE', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SHOW_LINKED_PROJECT_MESSAGE
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.isTetherConfiguration).toBeTruthy();
    expect(component.popupDialogTitle).toBe(GlobalConstants.TetherConfigurationTitle);
    expect(component.popupDialogBody).toBe(GlobalConstants.TetherConfigurationText);
  });

  it('should handle storage event for MSG_TITLE', () => {
    const alertMessage = 'Test warning message';
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.MSG_TITLE,
      newValue: JSON.stringify(alertMessage),
    });
    jest.spyOn(appShellFacade, 'getStorage').mockReturnValue(alertMessage);

    component.handleStorageEvent(event);

    expect(component.isMsgPopupVisible).toBeTruthy();
  });

  it('should handle storage event for execute paste logic', () => {
    component.duplicateItemList = [];
    component.duplicateListIndex = 0;
    const alertMessage = 'Test warning message';
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DuplicateItemsUpdate,
      newValue: JSON.stringify(alertMessage),
    });
    jest.spyOn(component, 'onShowDuplicateError');
    jest.spyOn(component, 'executePasteLogic');

    component.handleStorageEvent(event);

    expect(component.duplicateItemList).toBeNull();
    expect(component.duplicateListIndex).toBe(0);
    expect(component.replaceAll).toBeFalsy();
  });

  it('should handle storage event', () => {
    const result: Item[] = [{
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      specId: '',
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    }];
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSQUE_CONNECT_RESULT,
      newValue: JSON.stringify('5'),
    });
  
    component.isMsgPopupVisible = true;
    component.dialogTitle = 'Test Title';
    component.dialogBody = 'Test Body';
  
    
    jest.spyOn(component.facade, 'updateStorage');
    jest.spyOn(component.facade, 'getStorage').mockReturnValue('Test Storage Value');    
  
    component.handleStorageEvent(event);
  
    expect(component.isMsgPopupVisible).toBe(false);
    expect(component.dialogTitle).toBe('Test Title');
    expect(component.dialogBody).toBe('Test Body');
    expect(component.facade.updateStorage).toHaveBeenCalled();
    expect(component.facade.getStorage).toHaveBeenCalled();
  });

  it('should hide the message popup and clear the dialog properties on okClickPopupMessage(Duplicate)', () => {
    // Act
    const mockWorksharingService = TestBed.inject(WorksharingService);
    Object.defineProperty(mockWorksharingService, 'defaultTypeNotFoundForDuplicate$', {
      get: jest.fn(() => of(false)),
    });
    component.isDuplicateTypeNotFound = true;
    component.popupDialogTitle = 'Title';
    component.popupDialogBody = 'Body';

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.okClickPopupMessage('Duplicate');

    // Assert
    expect(component.isDuplicateTypeNotFound).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should hide the message popup and clear the dialog properties on okClickPopupMessage(WorksharingSync)', () => {
    // Arrange
    const mockWorksharingService = TestBed.inject(WorksharingService);
    Object.defineProperty(mockWorksharingService, 'worksharingSyncNecessary$', {
      get: jest.fn(() => of(false)),
    });
    component.isWorksharingSyncNecessary = true;
    component.popupDialogTitle = 'Title';
    component.popupDialogBody = 'Body';

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.okClickPopupMessage('WorksharingSync');

    // Assert
    expect(component.isWorksharingSyncNecessary).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should hide the message popup and clear the dialog properties on okClickPopupMessage(ProcessingNoAccess)', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingWorksharingNoAccess$', {
      get: jest.fn(() => of(false)),
    });
    component.isProcessingNoAccess = true;
    component.popupDialogTitle = 'Title';
    component.popupDialogBody = 'Body';

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.okClickPopupMessage('ProcessingNoAccess');

    // Assert
    expect(component.isProcessingNoAccess).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should hide the message popup and clear the dialog properties on okClickPopupMessage(ProcessingNoActiveDocument)', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingNoActiveDocument$', {
      get: jest.fn(() => of(false)),
    });
    component.isProcessingNoActiveDocument = true;
    component.popupDialogTitle = 'Title';
    component.popupDialogBody = 'Body';

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.okClickPopupMessage('ProcessingNoActiveDocument');

    // Assert
    expect(component.isProcessingNoActiveDocument).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should hide the message popup and clear the dialog properties on okClickPopupMessage(ProcessingExtendTrimError)', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingExtendTrimError$', {
      get: jest.fn(() => of(false)),
    });
    component.isProcessingExtendTrimError = true;
    component.popupDialogTitle = 'Title';
    component.popupDialogBody = 'Body';

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.okClickPopupMessage('ProcessingExtendTrimError');

    // Assert
    expect(component.isProcessingExtendTrimError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should hide the message popup and clear the dialog properties on okClickPopupMessage(ProcessingConduitRunsBendAngleError)', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduitRunsBendAngleError$', {
      get: jest.fn(() => of(false)),
    });
    component.isProcessingConduitRunsBendAngleError = true;
    component.popupDialogTitle = 'Title';
    component.popupDialogBody = 'Body';

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.okClickPopupMessage('ProcessingConduitRunsBendAngleError');

    // Assert
    expect(component.isProcessingConduitRunsBendAngleError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should hide the message popup and clear the dialog properties on okClickPopupMessage(ProcessingConduitRunsAngleError)', () => {
    // Arrange
    const mockProcessingService = TestBed.inject(ProcessingService);
    Object.defineProperty(mockProcessingService, 'processingConduitRunsAngleError$', {
      get: jest.fn(() => of(false)),
    });
    component.isProcessingConduitRunsAngleError = true;
    component.popupDialogTitle = 'Title';
    component.popupDialogBody = 'Body';

    // Act
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.okClickPopupMessage('ProcessingConduitRunsAngleError');

    // Assert
    expect(component.isProcessingConduitRunsAngleError).toBe(false);
    expect(component.popupDialogTitle).toBe('');
    expect(component.popupDialogBody).toBe('');
  });

  it('should handle storage event', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSQUE_CONNECT_RESULT,
      newValue: JSON.stringify('7'),
    });
    jest.spyOn(component.facade, 'getStorage').mockReturnValue('testTitle');
    jest.spyOn(component.facade, 'updateStorage');
    jest.spyOn(appShellFacade, 'updateLocalStorage');
    
    // Act
    component.handleStorageEvent(event);
    
    // Assert
    expect(component.facade.updateStorage).toHaveBeenCalled();
  });

  it('should handle storage event for apply panel data response', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.PANEL_DATA_VALIDATION_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.NoSelection),
    });
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isMsgPopupVisible).toBe(true);
    expect(component.dialogTitle).toBe(GlobalConstants.SelectApplyPanelSelectionRequired);
    expect(component.dialogBody).toBe(GlobalConstants.SelectApplyPanelSelectionStructure);
  });

  it('should handle storage event for apply panel data response', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.PANEL_DATA_VALIDATION_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.SelectionMismatch),
    });
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isMsgPopupVisible).toBe(true);
    expect(component.dialogTitle).toBe(GlobalConstants.SelectApplyPanelSelectionMismatch);
    expect(component.dialogBody).toBe(GlobalConstants.SelectApplyPanelSelectConduit);
  });

  it('should handle storage event for convert options response', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CONVERT_SYSTEM_RESPONSE,
      newValue: JSON.stringify(ConvertOptionReturnCodes.ConduitTypeRequired),
    });
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isMsgPopupVisible).toBe(true);
    expect(component.dialogTitle).toBe(GlobalConstants.FabConduitTypeRequired);
    expect(component.dialogBody).toBe(GlobalConstants.FabConduitTypeNotAvailable);
  });

  it('should handle storage event for convert options response', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CONVERT_SYSTEM_RESPONSE,
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTraySizeMismatch),
    });
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isMsgPopupVisible).toBe(true);
    expect(component.dialogTitle).toBe(GlobalConstants.ConvertSystem);
    expect(component.dialogBody).toBe(GlobalConstants.CableTraySizeNotFound);
  });

  it('should handle storage event for convert options response', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CONVERT_SYSTEM_RESPONSE,
      newValue: JSON.stringify(ConvertOptionReturnCodes.IsWireMeshAndClearance),
    });
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isMsgPopupVisible).toBe(true);
    expect(component.dialogTitle).toBe(GlobalConstants.ConvertSystem);
    expect(component.dialogBody).toBe(GlobalConstants.SelectedStructureDoesNotSupport);
  });

  it('should handle UPDATE_FAMILIES event', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.UPDATE_FAMILIES,
      newValue: JSON.stringify('true'),
    });
    jest.spyOn(acrylicSurfaceService, 'hide');
    
    // Act
    component.handleStorageEvent(event);
    
    // Assert
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
    expect(component.areMissing).toBeTruthy();
    expect(component.isDisapprovalButtonDisabled).toBeFalsy();
    expect(component.dialogTitle).toBe(GlobalConstants.TitleForUpdateGenericFittings);
    expect(component.dialogBody).toBe(GlobalConstants.BodyForUpdateGenericFittings);
  });

  it('should handle DOWNLOAD_MISSING_FAMILIES event when no missing families found', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOWNLOAD_MISSING_FAMILIES,
      newValue: JSON.stringify('true'),
    });
    jest.spyOn(appShellFacade, 'checkIfMissingFamilies').mockReturnValue(of(DownloadFamiliesReturnCodes.NotDownload));
    jest.spyOn(acrylicSurfaceService, 'hide');
    
    // Act
    component.handleStorageEvent(event);
    
    // Assert
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
    expect(component.areMissing).toBeFalsy();
  });

  it('should handle DOWNLOAD_MISSING_FAMILIES event when unreferenced families found', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOWNLOAD_MISSING_FAMILIES,
      newValue: JSON.stringify('true'),
    });
    jest.spyOn(appShellFacade, 'checkIfMissingFamilies').mockReturnValue(of(DownloadFamiliesReturnCodes.Download));
    jest.spyOn(acrylicSurfaceService, 'hide');
    
    // Act
    component.handleStorageEvent(event);
    
    // Assert
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
    expect(component.areMissing).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.DownloadMissingFamiliesTitle);
    expect(component.dialogBody).toBe(GlobalConstants.DownloadMissingFamiliesBody);
  });

  it('should handle DOWNLOAD_GENERIC_FAMILIES event', fakeAsync(() => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOWNLOAD_GENERIC_FAMILIES,
      newValue: JSON.stringify('true')
    });
    
    // Act
    component.handleStorageEvent(event);

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
    
    // Assert
    expect(component.isLoading).toBeTruthy();
    expect(component.progressBarTitle).toBe(GlobalConstants.Downloading);
    expect(component.progressBarBody).toBe(GlobalConstants.GenericFamilies);
  }));

  it('should handle CHECK_MISSING_FAMILIES event with status Download', fakeAsync(() => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CHECK_MISSING_FAMILIES,
      newValue: 'true'
    });
    
    // Act
    component.handleStorageEvent(event);

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
    
    // Assert
    expect(component.isLoading).toBeFalsy();
    expect(component.areMissing).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.DownloadMissingFamiliesTitle);
    expect(component.dialogBody).toBe(GlobalConstants.DownloadMissingFamiliesBody);
  }));

  it('should handle CHECK_MISSING_FAMILIES event with status NotDownload', fakeAsync(() => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CHECK_MISSING_FAMILIES,
      newValue: 'false'
    });
    jest.spyOn(appShellFacade, 'checkInvalidShortcuts').mockReturnValue(of(ElectricalSettingsReturnCodes.Success));
    
    // Act
    component.handleStorageEvent(event);

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
    
    // Assert
    expect(component.isLoading).toBeFalsy();
    expect(component.areMissing).toBeFalsy();
    expect(appShellFacade.checkInvalidShortcuts).toHaveBeenCalled();
  }));

  it('should download missing families', fakeAsync(() => {
    // Arrange
    component.confirmationButton = GlobalConstants.Yes;
    component.downloadType = GlobalConstants.MissingFamiliesType;
    jest.spyOn(component.facade, 'downloadMissingFamilies').mockReturnValue(of(true));
    jest.spyOn(component.facade, 'checkInvalidShortcuts').mockReturnValue(of(ElectricalSettingsReturnCodes.Success));

    // Act
    component.onConfirmationClick();

    // Assert
    expect(component.isLoading).toBeTruthy();
    expect(component.progressBarTitle).toBe(GlobalConstants.Downloading);
    expect(component.progressBarBody).toBe(GlobalConstants.MissingFamilies);

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
    
    expect(component.facade.checkInvalidShortcuts).toHaveBeenCalled();
  }));

  it('should fail when download missing families', fakeAsync(() => {
    // Arrange
    component.confirmationButton = GlobalConstants.Yes;
    component.downloadType = GlobalConstants.MissingFamiliesType;
    jest.spyOn(component.facade, 'downloadMissingFamilies').mockReturnValue(of(false));

    // Act
    component.onConfirmationClick();

    // Assert
    expect(component.isLoading).toBeTruthy();
    expect(component.progressBarTitle).toBe(GlobalConstants.Downloading);
    expect(component.progressBarBody).toBe(GlobalConstants.MissingFamilies);

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
    
    expect(component.dialogTitle).toBe(GlobalConstants.TitleForUnableToDownloadMissingFamilies);
    expect(component.dialogBody).toBe(GlobalConstants.BodyForUnableToDownloadMissingFamilies);
  }));

  it('should download generic families', fakeAsync(() => {
    // Arrange
    component.confirmationButton = GlobalConstants.Yes;
    component.downloadType = GlobalConstants.GenericFamilies;
    jest.spyOn(appShellFacade, 'updateGenericFittings').mockReturnValue(of(DownloadFamiliesReturnCodes.Download));

    // Act
    component.onConfirmationClick();

    // Assert
    expect(component.isLoading).toBeTruthy();
    expect(component.progressBarTitle).toBe(GlobalConstants.Downloading);
    expect(component.progressBarBody).toBe(GlobalConstants.GenericFamilies);

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
    
    expect(component.areMissing).toBeFalsy();
    expect(component.isLoading).toBeFalsy();
  }));

  it('should fail on download generic families', fakeAsync(() => {
    // Arrange
    component.confirmationButton = GlobalConstants.Yes;
    component.downloadType = GlobalConstants.GenericFamilies;
    jest.spyOn(appShellFacade, 'updateGenericFittings').mockReturnValue(of(DownloadFamiliesReturnCodes.Error));

    // Act
    component.onConfirmationClick();

    // Assert
    expect(component.isLoading).toBeTruthy();
    expect(component.progressBarTitle).toBe(GlobalConstants.Downloading);
    expect(component.progressBarBody).toBe(GlobalConstants.GenericFamilies);

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
    
    expect(component.areMissing).toBeFalsy();
    expect(component.isLoading).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.TitleForUpdateGenericFittings);
    expect(component.dialogBody).toBe(GlobalConstants.BodyForUpdateGenericFittingsError);
  }));

  it('should close the dialog', fakeAsync(() => {
    // Arrange
    component.isError = true;
    component.confirmationButton = GlobalConstants.Dismiss;
    const spy = jest.spyOn(appShellFacade, 'checkInvalidShortcuts').mockReturnValue(of(ElectricalSettingsReturnCodes.Success));

    // Act
    component.onConfirmationClick();

    // Assert
    expect(component.areMissing).toBeFalsy();
    expect(component.isError).toBeFalsy();
    expect(spy).toHaveBeenCalled();
  }));

  it('should set isEditDuplicateElectricalItemAlert to false and update local storage on onOkClick', () => {
    // Arrange
    component.isEditDuplicateElectricalItemAlert = true;
    jest.spyOn(component.facade, 'updateLocalStorage');

    // Act
    component.onOkClick();

    // Assert
    expect(component.isEditDuplicateElectricalItemAlert).toBe(false);
    expect(component.facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SHOW_EDIT_DUPLICATE_ITEM_WINDOW, true);
  });

  it('should set isEditDuplicateElectricalItemAlert to false and update local storage on onNoClick', () => {
    // Arrange
    component.isEditDuplicateElectricalItemAlert = true;
    jest.spyOn(component.facade, 'updateLocalStorage');

    // Act
    component.onNoClick();

    // Assert
    expect(component.isEditDuplicateElectricalItemAlert).toBe(false);
    expect(component.facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SHOW_EDIT_DUPLICATE_ITEM_WINDOW, false);
  });
 
  it('should handle storage event for apply panel data response', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SHOW_EDIT_DUPLICATE_ITEM_ALERT,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.NoSelection),
    });
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isEditDuplicateElectricalItemAlert).toBe(true);
    expect(component.dialogTitle).toBe(GlobalConstants.TitleForEditDuplicateElectricalItem);
    expect(component.dialogBody).toBe(GlobalConstants.BodyForEditDuplicateElectricalItem);
  });

   it('should return PROCESSING_NO_ACCESS when isProcessingNoAccess is true', () => {
    component.isProcessingNoAccess = true;
    expect(component.getPopupMessageType()).toBe(GlobalConstants.PROCESSING_NO_ACCESS);
  });

  it('should return PROCESSING_NO_ACTIVE_DOCUMENT when isProcessingNoActiveDocument is true', () => {
    component.isProcessingNoActiveDocument = true;
    expect(component.getPopupMessageType()).toBe(GlobalConstants.PROCESSING_NO_ACTIVE_DOCUMENT);
  });

  it('should return WORKSHARING_SYNC when isWorksharingSyncNecessary is true', () => {
    component.isWorksharingSyncNecessary = true;
    expect(component.getPopupMessageType()).toBe(GlobalConstants.WORKSHARING_SYNC);
  });

  it('should return NO_DUPLICATE_TYPE when isDuplicateTypeNotFound is true', () => {
    component.isDuplicateTypeNotFound = true;
    expect(component.getPopupMessageType()).toBe(GlobalConstants.NO_DUPLICATE_TYPE);
  });

  it('should return PROCESSING_EXTEND_TRIM_ERROR when isProcessingExtendTrimError is true', () => {
    component.isProcessingExtendTrimError = true;
    expect(component.getPopupMessageType()).toBe(GlobalConstants.PROCESSING_EXTEND_TRIM_ERROR);
  });

  it('should return PROCESSING_CONDUIT_RUNS_BEND_ANGLE_ERROR when isProcessingConduitRunsBendAngleError is true', () => {
    component.isProcessingConduitRunsBendAngleError = true;
    expect(component.getPopupMessageType()).toBe(GlobalConstants.PROCESSING_CONDUIT_RUNS_BEND_ANGLE_ERROR);
  });

  it('should reset elementMovementDialog and hide element movement dialog on onShiftValueOk call', () => {
    // Arrange
    component.elementMovementDialog = 'Some dialog text';
    component.showElementMovement = true;

    // Act
    component.onShiftValueOk();

    // Assert
    expect(component.elementMovementDialog).toBe('');
    expect(component.showElementMovement).toBe(false);
  });
 
  it('should handle storage event for no system selected', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.NO_SYSTEM_SELECTED,
      newValue: JSON.stringify(true),
    });

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isError).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.TitleNoSystemSelected);
    expect(component.dialogBody).toBe(GlobalConstants.BodyNoSystemSelected);
    expect(component.isDisapprovalButtonDisabled).toBeTruthy();
  });
 
  it('should handle storage event for system name does not exist', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_NAME_DOES_NOT_EXIST,
      newValue: JSON.stringify(true),
    });

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isError).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.InvalidSelection);
    expect(component.dialogBody).toBe(GlobalConstants.SystemNameDoesNotExist);
    expect(component.isDisapprovalButtonDisabled).toBeTruthy();
  });
 
  it('should handle storage event for feature may not work with selection', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.FEATURE_MAY_NOT_WORK_WITH_SELECTION,
      newValue: JSON.stringify(true),
    });

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isError).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.InvalidSelection);
    expect(component.dialogBody).toBe(GlobalConstants.FeatureMayNotWorkWithSelection);
    expect(component.isDisapprovalButtonDisabled).toBeTruthy();
  });
 
  it('should handle storage event for select conduit/cable tray/fitting', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SELECT_CONDUIT_CABLE_TRAY_FITTING,
      newValue: JSON.stringify(true),
    });

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isError).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.InvalidSelection);
    expect(component.dialogBody).toBe(GlobalConstants.SelectConduitCableTrayFitting);
    expect(component.isDisapprovalButtonDisabled).toBeTruthy();
  });
 
  it('should handle storage event for selection mismatch equipment', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SELECTION_MISMATCH_EQUIPMENT,
      newValue: JSON.stringify(true),
    });

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isError).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.InvalidSelection);
    expect(component.dialogBody).toBe(GlobalConstants.SelectionMismatchEquipmentBody);
    expect(component.isDisapprovalButtonDisabled).toBeTruthy();
  });
 
  it('should handle storage event for family not exists', () => {
    // Arrange
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.FAMILY_NOT_EXISTS,
      newValue: JSON.stringify(true),
    });

    // Act
    component.handleStorageEvent(mockEvent);

    // Assert
    expect(component.isError).toBeTruthy();
    expect(component.dialogTitle).toBe(GlobalConstants.InvalidSelection);
    expect(component.dialogBody).toBe(GlobalConstants.FamilyNotExistsBody);
    expect(component.isDisapprovalButtonDisabled).toBeTruthy();
  });
});