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

describe('DockableReceiveController', () => {
  let controller: DockableReceiveController;
  let localStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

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
    setProcessingExtendTrimError: jest.fn(),
    setProcessingConduitRunsBendAngleError: jest.fn(),
    setProcessingConduitRunsAngleError: jest.fn(),
  });

  let dockableMessagesService: DockableMessagesService = <DockableMessagesService>(<unknown>{
    set: jest.fn(),
    setInvalidSelection: jest.fn(),
    setSelectionMismatchCodeChecking: jest.fn(),
    setStructureSelectionMissing: jest.fn(),
    setSelectionMismatchConduits: jest.fn(),
    setSpecificationMissing: jest.fn(),
    setSelectionMismatchEquipment: jest.fn(),
    setFamilyNotExists: jest.fn(),
    setConduitSelectionNominalSize: jest.fn(),
    setSystemSelectionRequired: jest.fn(),
    setFittingsOrStraightsSelectionRequired: jest.fn(),
    setCodeCheckingExceedingMaximumAngle: jest.fn()
  });

  beforeEach(() => {
    controller = new DockableReceiveController(localStorageService, worksharingService, processingService,dockableMessagesService);
  });

  it('should update the element selection status in local storage', () => {
    const response = true;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.UpdateSelectionChangesStatus(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ELEMENT_SELECTION_STATUS, response);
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

  describe('DockableReceiveController', () => {
    let controller: DockableReceiveController;
    let localStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
      updateDispatchLocalStorage: jest.fn(),
    });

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
      setProcessingExtendTrimError: jest.fn(),
      setProcessingConduitRunsBendAngleError: jest.fn(),
      setProcessingConduitRunsAngleError: jest.fn(),
    });

    let dockableMessagesService: DockableMessagesService = <DockableMessagesService>(<unknown>{
      set: jest.fn(),
      setInvalidSelection: jest.fn(),
      setSelectionMismatchCodeChecking: jest.fn(),
      setStructureSelectionMissing: jest.fn(),
      setSelectionMismatchConduits: jest.fn(),
      setSpecificationMissing: jest.fn(),
      setSelectionMismatchEquipment: jest.fn(),
      setFamilyNotExists: jest.fn(),
      setConduitSelectionNominalSize: jest.fn(),
      setSystemSelectionRequired: jest.fn(),
      setFittingsOrStraightsSelectionRequired: jest.fn(),
      setCodeCheckingExceedingMaximumAngle: jest.fn()
    });

    beforeEach(() => {
      controller = new DockableReceiveController(localStorageService, worksharingService, processingService, dockableMessagesService);
    });

    it('should update the element selection status in local storage', () => {
      const response = true;
      const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

      controller.UpdateSelectionChangesStatus(response);

      expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ELEMENT_SELECTION_STATUS, response);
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

    it('should call setStructureSelectionMissing when StructureSelectionMissing is called', () => {
      const spy = jest.spyOn(dockableMessagesService, 'setStructureSelectionMissing');
      controller.StructureSelectionMissing();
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

    it('should call setConduitSelectionNominalSize when ConduitSelectionNominalSize is called', () => {
      const spy = jest.spyOn(dockableMessagesService, 'setConduitSelectionNominalSize');
      controller.ConduitSelectionNominalSize();
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should call setSystemSelectionRequired when SystemSelectionRequired is called', () => {
      const spy = jest.spyOn(dockableMessagesService, 'setSystemSelectionRequired');
      controller.SystemSelectionRequired();
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should call setFittingsOrStraightsSelectionRequired when FittingsOrStraightsSelectionRequired is called', () => {
      const spy = jest.spyOn(dockableMessagesService, 'setFittingsOrStraightsSelectionRequired');
      controller.FittingsOrStraightsSelectionRequired();
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should call setCodeCheckingExceedingMaximumAngle when CodeCheckingExceedingMaximumAngle is called', () => {
      const spy = jest.spyOn(dockableMessagesService, 'setCodeCheckingExceedingMaximumAngle');
      controller.CodeCheckingExceedingMaximumAngle(true, 90, 30);
      expect(spy).toHaveBeenCalledWith(true, 90, 30);
    });

  });
});
