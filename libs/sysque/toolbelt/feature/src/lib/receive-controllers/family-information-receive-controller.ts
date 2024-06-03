/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFamilyInformationReturnCodes } from '../models/family-information-model';
import { FamilyInformationService } from '../../../../utils/src/lib/sysque-backend/family-information.service';


export class FamilyInformationReceiveController {
  constructor(private familyInformationService: FamilyInformationService) {}

  public JunctionBoxFamilyInformationSaveResult(response: AddFamilyInformationReturnCodes): void {
    this.familyInformationService.setJunctionBoxFamilyInformationSaveResponse(response);
  }
}