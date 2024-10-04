/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Inject } from '@angular/core';
import {
  ADD_FAMILY_INFORMATION_FACADE_TOKEN,
  IAddFamilyInformationFacade,
} from '../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { IFamilyInformationItem } from '../../../../../toolbelt/feature/src/lib/components/add-family-information/add-family-information-types';

export class AddFamilyProjectDataInfo {
  constructor(
    @Inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN) private addFamilyInformationFacade: IAddFamilyInformationFacade
  ) {}

  public getModifiedProjectParameters(item: IFamilyInformationItem, isProjectDataBtnDisabled: boolean): void {
    if (Array.isArray(item.parameters)) {
      item.parameters = { parameters: [] };
    }
    if (isProjectDataBtnDisabled) {
      this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.PROJECT_PARAMS, []);
    }
    const result = this.addFamilyInformationFacade.getUpdatedProjectParameters() as any;
    if (result !== null && result !== undefined) {
    item.parameters = result['updatedProjectParameters'];
    const editFamilyItem = this.addFamilyInformationFacade.getEditFamilyInformationItem() as IFamilyInformationItem;
    item.pushParameters = !isProjectDataBtnDisabled ? editFamilyItem?.pushParameters : '';
    this.addFamilyInformationFacade.updateLocalStorage(GlobalConstants.IS_PROJECT_DATA_SAVED, true);
    }
  }
}