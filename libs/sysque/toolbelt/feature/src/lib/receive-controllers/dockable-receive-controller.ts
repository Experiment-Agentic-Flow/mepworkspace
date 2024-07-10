/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';
import { GlobalConstants } from '../constants/global-constants';
import { PanelCircuitDataReturnCodes } from '../models/panel-circuit-data-return-codes';
import { FamilyInformationItem } from '../models/family-information-model';
import { RotateElementReturnCodes } from '../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { ShiftSegmentReturnCodes } from '../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';
import { WorksharingService } from 'libs/sysque/toolbelt/utils/src/lib/sysque-worksharing/sysque-worksharing.service';

export class DockableReceiveController {
  constructor(private localStorageService: LocalStorageService, private worksharingService: WorksharingService) {}

  public UpdateSelectionChangesStatus(response: boolean): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.ELEMENT_SELECTION_STATUS, response);
  }

  public ApplyPanelDataStatus(response: PanelCircuitDataReturnCodes, fittingCount: number): void {
    this.localStorageService.updateDispatchLocalStorage(
      GlobalConstants.DOCKABLE_PANEL_DATA_FITTING_COUNT,
      fittingCount
    );
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE, response);
  }

  public CableTrayFamilyInformationResult(response: FamilyInformationItem): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  }

  public ConduitFamilyInformationResult(response: FamilyInformationItem): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  }

  public JunctionBoxFamilyInformationResult(response: FamilyInformationItem): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  }

  public FieldFabFamilyInformationResult(response: FamilyInformationItem): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  }

  public HandAndMachineBendFamilyInformationResult(response: FamilyInformationItem): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  }

  public KickHandAndMachineBendFamilyInformationResult(response: FamilyInformationItem): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  }

  public ShowNonStandardResult(response: boolean): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.SHOW_NON_STANDARD_RESPONSE, response);
  }

  public RotateElementResult(response: RotateElementReturnCodes): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.ROTATE_ELEMENT_RESPONSE, response);
  }

  public ShiftSegmentResult(response: ShiftSegmentReturnCodes): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.SHIFT_SEGMENT_RESPONSE, response);
  }

  public WorksharingProgressStartMessage(): void {
    this.worksharingService.setWorksharingInProgress(true);
  }

  public WorksharingProgressEndMessage(): void {
    this.worksharingService.setWorksharingInProgress(false);
  }

  public WorksharingSyncMessage(): void {
    this.worksharingService.setWorksharingSyncNecessary(true);
  }

  public DuplicationDefaultTypeNotFound(): void {
    this.worksharingService.setDefaultTypeNotFoundForDuplicate(true);
  }
}
