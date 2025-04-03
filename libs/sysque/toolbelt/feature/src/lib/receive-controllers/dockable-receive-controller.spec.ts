/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DockableReceiveController } from './dockable-receive-controller';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../constants/global-constants';
import { PanelCircuitDataReturnCodes } from '../models/panel-circuit-data-return-codes';
import { FamilyInformationItem } from '../models/family-information-model';
import { RotateElementReturnCodes } from '../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { ShiftSegmentReturnCodes } from '../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';
import { WorksharingService } from '../../../../utils/src/lib/sysque-worksharing/sysque-worksharing.service';
import { ProcessingService } from '../../../../utils/src/lib/sysque-processing/sysque-processing.service';
import { DockableMessagesService } from '../../../../utils/src/lib/sysque-dockable-messages/sysque-dockable-messages.service';
import { AcrylicSurfaceService } from '../acrylic-surface/acrylic-surface.service';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SysQueGaugeReturnCodes } from '../models/sysque-gauge-return-codes';
import { ConvertOptionReturnCodes } from '../models/place-coupling-return-codes';
import { RotateElementDirection } from '../models/rotate-element-direction';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { DeviceEquipmentDetailsReturnCodes } from '../models/device-equipment-details-return-codes';

describe('DockableReceiveController', () => {
  let controller: DockableReceiveController;
  let localStorageService: jest.Mocked<LocalStorageService>;

  let worksharingService: WorksharingService = <WorksharingService>(<unknown>{
    setWorksharingInProgress: jest.fn(),
    setWorksharingSyncNecessary: jest.fn(),
    setDefaultTypeNotFoundForDuplicate: jest.fn(),
  });

  let processingService: ProcessingService = <ProcessingService>(<unknown>{
    setInitializeProcessing: jest.fn(),
    setProcessingWorksharingNoAccess: jest.fn(),
    setProcessingNoActiveDocument: jest.fn(),
    setProcessingCableTrayFittings: jest.fn(),
    setProcessingCableTrays: jest.fn(),
    setProcessingConduitFittings: jest.fn(),
    setProcessingConduits: jest.fn(),
    setProcessingFieldFabConduits: jest.fn(),
    setProcessingFabConduitsConnectivity: jest.fn(),
    setProcessingExtendTrimError: jest.fn(),
    setProcessingConduitRunsBendAngleError: jest.fn(),
    setProcessingConduitRunsAngleError: jest.fn(),
    setProcessingTakeOffFittings: jest.fn(),
    setSystemsInfo: jest.fn(),
  });

  let dockableMessagesService: DockableMessagesService = <DockableMessagesService>(<unknown>{
    set: jest.fn(),
    setInvalidSelection: jest.fn(),
    setSelectionMismatchCodeChecking: jest.fn(),
    setSelectionMismatchConduits: jest.fn(),
    setSpecificationMissing: jest.fn(),
    setSelectionMismatchEquipment: jest.fn(),
    setFamilyNotExists: jest.fn(),
    setCodeCheckingExceedingMaximumAngle: jest.fn(),
    setWireFillSpecInformationNotAvailable: jest.fn(),
    setCommentsOrConduitIdMissing: jest.fn(),
    setConduitFillExceeds40PercentCheckingOrNotError: jest.fn(),
    setUpdatingExtendedData: jest.fn(),
    setUnableToProcessFittingsError: jest.fn()
  });

  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  beforeEach(() => {
    acrylicSurfaceService = {
      hide: jest.fn(),
      show: jest.fn()
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    localStorageService = {
      updateDispatchLocalStorage: jest.fn(),
      getStorage: jest.fn()
    } as unknown as jest.Mocked<LocalStorageService>;

    controller = new DockableReceiveController(localStorageService, worksharingService, processingService, dockableMessagesService, acrylicSurfaceService);
  });

  it('should update the element selection status in local storage', () => {
    const response = true;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.UpdateSelectionChangesStatus(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ELEMENT_SELECTION_STATUS, response);
  });

  it('should transform and set systems info correctly', () => {
    const systemsList = [
      {
        Id: '1',
        Name: 'System1',
        UnitType: 'Type1',
        InVisibility: 'true',
        SystemShape: 'Shape1',
        IsHangerEnabled: false,
        IsClearance: true,
      },
    ];

    const expectedTransformedList: SystemInfo[] = [
      {
        id: '1',
        name: 'System1',
        unitType: 'Type1',
        inVisibility: 'true',
        systemShape: 'Shape1',
        isHangerEnabled: false,
        isClearance: true,
      },
    ];

    controller.GetSystemsList(systemsList);

    expect(processingService.setSystemsInfo).toHaveBeenCalledWith(expectedTransformedList);
  });

  it('should update the dockable panel data response and fitting count in local storage', () => {
    const response: PanelCircuitDataReturnCodes = PanelCircuitDataReturnCodes.Success;
    const fittingCount = 10;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.ApplyPanelDataStatus(response, fittingCount);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.DOCKABLE_PANEL_DATA_FITTING_COUNT,
      fittingCount
    );
    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.CableTrayFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.ConduitFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.JunctionBoxFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.FieldFabFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.HandAndMachineBendFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.KickHandAndMachineBendFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.UserCustomContentFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.HangerSpecificationFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update local storage with SHOW_NON_STANDARD_RESPONSE', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    controller.ShowNonStandardResult(true);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SHOW_NON_STANDARD_RESPONSE, true);
  });

  it('should update local storage with ROTATE_ELEMENT_RESPONSE', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    const response = RotateElementReturnCodes.Success;
    controller.RotateElementResult(response);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ROTATE_ELEMENT_RESPONSE, response);
  });

  it('should update local storage with SHIFT_SEGMENT_RESPONSE', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    const response = ShiftSegmentReturnCodes.Success;
    controller.ShiftSegmentResult(response);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SHIFT_SEGMENT_RESPONSE, response);
  });

  it('should call setWorksharingInProgress with true when WorksharingProgressStartMessage is called', () => {
    const spy = jest.spyOn(worksharingService, 'setWorksharingInProgress');
    controller.WorksharingProgressStartMessage();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setWorksharingInProgress with false when WorksharingProgressEndMessage is called', () => {
    const spy = jest.spyOn(worksharingService, 'setWorksharingInProgress');
    controller.WorksharingProgressEndMessage();
    expect(spy).toHaveBeenCalledWith(false);
  });

  it('should call setWorksharingSyncNecessary when WorksharingSyncMessage is called', () => {
    const spy = jest.spyOn(worksharingService, 'setWorksharingSyncNecessary');
    controller.WorksharingSyncMessage();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setDefaultTypeNotFoundForDuplicate when DuplicationDefaultTypeNotFound is called', () => {
    const spy = jest.spyOn(worksharingService, 'setDefaultTypeNotFoundForDuplicate');
    controller.DuplicationDefaultTypeNotFound();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setInitializeProcessing with true when InitializeProcessing is called', () => {
    const spy = jest.spyOn(processingService, 'setInitializeProcessing');
    controller.InitializeProcessing();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setInitializeProcessing with false when StopProcessing is called', () => {
    const spy = jest.spyOn(processingService, 'setInitializeProcessing');
    controller.StopProcessing();
    expect(spy).toHaveBeenCalledWith(false);
  });

  it('should call setProcessingWorksharingNoAccess when ProcessingWorksharingNoAccess is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingWorksharingNoAccess');
    controller.ProcessingWorksharingNoAccess();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setProcessingNoActiveDocument when ProcessingNoActiveDocument is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingNoActiveDocument');
    controller.ProcessingNoActiveDocument();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setProcessingCableTrayFittings with the value of ProcessingCableTrayFittings when it is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingCableTrayFittings');
    controller.ProcessingCableTrayFittings(5);
    expect(spy).toHaveBeenCalledWith(5);
  });

  it('should call setProcessingCableTrays with the value of ProcessingCableTrays when it is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingCableTrays');
    controller.ProcessingCableTrays(3);
    expect(spy).toHaveBeenCalledWith(3);
  });

  it('should call setProcessingConduitFittings with the value of ProcessingConduitFittings when it is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingConduitFittings');
    controller.ProcessingConduitFittings(6);
    expect(spy).toHaveBeenCalledWith(6);
  });

  it('should call setProcessingConduits with the value of ProcessingConduits when it is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingConduits');
    controller.ProcessingConduits(8);
    expect(spy).toHaveBeenCalledWith(8);
  });

  it('should call setProcessingFieldFabConduits with the value of ProcessingFieldFabConduits when it is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingFieldFabConduits');
    controller.ProcessingFieldFabConduits(9);
    expect(spy).toHaveBeenCalledWith(9);
  });

  it('should call setProcessingFabConduitsConnectivity with the value of ProcessingFabConduitsConnectivity when it is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingFabConduitsConnectivity');
    controller.ProcessingFabConduitsConnectivity(9);
    expect(spy).toHaveBeenCalledWith(9);
  });

  it('should call setProcessingExtendTrimError when ProcessingExtendTrimError is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingExtendTrimError');
    controller.ProcessingExtendTrimError();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setProcessingConduitRunsBendAngleError when ProcessingConduitRunsBendAngleError is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingConduitRunsBendAngleError');
    controller.ProcessingConduitRunsBendAngleError();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setProcessingConduitRunsAngleError when ProcessingConduitRunsAngleError is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingConduitRunsAngleError');
    controller.ProcessingConduitRunsAngleError(3, 9);
    expect(spy).toHaveBeenCalledWith(3, 9);
  });

  it('should call setProcessingTakeOffFittings when ProcessingTakeOffFittings is called', () => {
    const spy = jest.spyOn(processingService, 'setProcessingTakeOffFittings');
    controller.ProcessingTakeOffFittings(3);
    expect(spy).toHaveBeenCalledWith(3);
  });

  it('should call setInvalidSelection when InvalidSelection is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setInvalidSelection');
    controller.InvalidSelection();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setSelectionMismatchCodeChecking when SelectionMismatchCableTray is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setSelectionMismatchCodeChecking');
    controller.SelectionMismatchCableTray();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setSelectionMismatchConduits when SelectionMismatchConduits is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setSelectionMismatchConduits');
    controller.SelectionMismatchConduits();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setSpecificationMissing when SpecificationMissing is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setSpecificationMissing');
    controller.SpecificationMissing();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setSelectionMismatchEquipment when SelectionMismatchEquipment is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setSelectionMismatchEquipment');
    controller.SelectionMismatchEquipment();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setFamilyNotExists when FamilyNotExists is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setFamilyNotExists');
    controller.FamilyNotExists();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setWireFillSpecInformationNotAvailable when WireFillSpecInformationNotAvailable is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setWireFillSpecInformationNotAvailable');
    controller.WireFillSpecInformationNotAvailable();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setCommentsOrConduitIdMissing when CommentsOrConduitIdMissing is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setCommentsOrConduitIdMissing');
    controller.CommentsOrConduitIdMissing();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setUpdatingExtendedData when UpdatingExtendedData is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setUpdatingExtendedData');
    controller.UpdatingExtendedData(2);
    expect(spy).toHaveBeenCalledWith(2);
  });

  it('should call setCodeCheckingExceedingMaximumAngle when CodeCheckingExceedingMaximumAngle is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setCodeCheckingExceedingMaximumAngle');
    controller.CodeCheckingExceedingMaximumAngle(true, 90, 30);
    expect(spy).toHaveBeenCalledWith(true, 90, 30);
  });

  it('should call setConduitFillExceeds40PercentCheckingOrNotError when ConduitFillExceeds40PercentCheckingOrNotError is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setConduitFillExceeds40PercentCheckingOrNotError');
    controller.ConduitFillExceeds40PercentCheckingOrNotError(true, false);
    expect(spy).toHaveBeenCalledWith(true, false);
  });

  it('should call setUnableToProcessFittingsError when UnableToProcessFittingsError is called', () => {
    const spy = jest.spyOn(dockableMessagesService, 'setUnableToProcessFittingsError');
    controller.UnableToProcessFittingsError();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call hide on acrylicSurfaceService when CloseAction is called', () => {   
    controller.CloseAction();
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });

  it('should update local storage when CloseAction is called', () => {
    // Arrange
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    const acrylicSurfaceSpy = jest.spyOn(acrylicSurfaceService, 'hide');

    // Act
    controller.CloseActionSetDockTrue();

    // Assert
    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DockableKey, true);
    expect(acrylicSurfaceSpy).toHaveBeenCalled();
  });

  it('should update local storage with SYSQUE_CONNECT_RESULT', () => {
    const response: SysQueGaugeReturnCodes = SysQueGaugeReturnCodes.Success;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
  
    controller.SysQueConnectResult(response);
  
    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_CONNECT_RESULT, response);
  });

  it('should update the download generic families status in local storage', () => {
    // Arrange
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.DownloadGenericFittingsStart();

    // Assert
    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOWNLOAD_GENERIC_FAMILIES, 'true');
  });

  it('should trigger when ended downloading generic families status in local storage', () => {
    // Arrange
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.DownloadGenericFittingsEnd(false);

    // Assert
    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.CHECK_MISSING_FAMILIES, false);
  });

  it('should update the CONVERT_SYSTEM_RESPONSE in local storage', () => {
    // Arrange
    const response = ConvertOptionReturnCodes.CableTrayTypeRequired;
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.ConvertOptionResult(response);

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.CONVERT_SYSTEM_RESPONSE, response);
  });

  it('should update the download families status in local storage', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.DownloadFamilies();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.DOWNLOAD_MISSING_FAMILIES, 'true');
  });

  it('should update the update generic families status in local storage', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.UpdateGenericFamilies();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.UPDATE_FAMILIES, 'true');
  });

  it('should update the update show non standard in local storage', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.UpdateShowNonStandard();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.UPDATE_SHOW_NON_STADARD, 'true');
  });

  it('should update the rotate element status in local storage', () => {
    // Arrange
    const direction = RotateElementDirection.Left;
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.RotateElement(direction);

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ROTATE_ELEMENT, direction);
  });

  it('should update the show acrylic surface status in local storage', () => {
    // Arrange
    const spy = jest.spyOn(acrylicSurfaceService, 'show');

    // Act
    controller.ShowAcrylicSurface();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should update the status for no status seelcted in local storage', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.NoSystemSelected();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.NO_SYSTEM_SELECTED, true);
  });

  it('should update the status for system does not exist in local storage', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.SystemNameDoesNotExist();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SYSTEM_NAME_DOES_NOT_EXIST, true);
  });

  it('should update the status for feature does not work with selection in local storage', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.FeatureMayNotWorkWithSelection();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.FEATURE_MAY_NOT_WORK_WITH_SELECTION, true);
  });

  it('should update the status for select conduit/cable tray/fitting in local storage', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.SelectConduitCableTrayFitting();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SELECT_CONDUIT_CABLE_TRAY_FITTING, true);
  });

  it('should update the releaseVersion and isLicenseValid for state in local storage', () => {
    // Arrange
    let state: SysqueElectricalState = {
      releaseVersion: '11.4',
      isLicenseValid: false,
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: ''
    };
    const spy1 = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(state);
    const spy2 = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.ReleaseVersionAndIsLicenseValid('11.4.1', true);

    // Assert
    expect(spy1).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(spy2).toHaveBeenCalled();
  });

  it('should update the satus for selection mismatch equipment in local storage', () => {
    // Arrange
    const response = DeviceEquipmentDetailsReturnCodes.SelectionMismatchEquipment;
    const spy1 = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.DeviceEquipmentDetailsErrorCode(response);

    // Assert
    expect(spy1).toHaveBeenCalledWith(GlobalConstants.SELECTION_MISMATCH_EQUIPMENT, true);
  });

  it('should update the satus for family not exists in local storage', () => {
    // Arrange
    const response = DeviceEquipmentDetailsReturnCodes.FamilyNotExists;
    const spy1 = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    controller.DeviceEquipmentDetailsErrorCode(response);

    // Assert
    expect(spy1).toHaveBeenCalledWith(GlobalConstants.FAMILY_NOT_EXISTS, true);
  });
});
