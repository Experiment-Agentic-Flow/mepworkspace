/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { AssignProjectDataReceiveController } from './assign-project-data-receive-controller';
import { ProjectDataReturnCodes } from '../models/project-data-return-codes';
import { ParamSize } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { GlobalConstants } from '../constants/global-constants';

describe('AssignProjectDataReceiveController', () => {
  let controller: AssignProjectDataReceiveController;
  let mockLocalStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

  beforeEach(() => {
    controller = new AssignProjectDataReceiveController(mockLocalStorageService);
  });

  it('should update dispatch local storage with response and paramSizes', () => {
    const response: ProjectDataReturnCodes = ProjectDataReturnCodes.SuccessImported;
    const paramSizes: ParamSize[] = [{ id: 'A', value: 'Text1' }];

    controller.ImportExportExcelResult(response, paramSizes);

    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE,
      { response, paramSizes }
    );
  });
});
