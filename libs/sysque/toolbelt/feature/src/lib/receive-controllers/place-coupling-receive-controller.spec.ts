/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { PlaceCouplingReceiveController } from './place-coupling-receive-controller';
import { ConvertOptionReturnCodes } from '../models/place-coupling-return-codes';
import { GlobalConstants } from '../constants/global-constants';

describe('PlaceCouplingReceiveController', () => {
  let controller: PlaceCouplingReceiveController;
  let localStorage: LocalStorageService = <LocalStorageService>(<unknown>{
    updateStorage: jest.fn(),
  });

  beforeEach(() => {
    controller = new PlaceCouplingReceiveController(localStorage);
  });

  it('placeCouplingResult should call updateStorage with PLACECOUPLING_RESPONSE', () => {
    // Arrange
    const response = ConvertOptionReturnCodes.Success;

    // Act
    controller.placeCouplingResult(response);

    // Assert
    expect(localStorage.updateStorage).toHaveBeenCalledWith(GlobalConstants.PLACE_COUPLING_RESPONSE, response);
  });

  it('convertOptionResult should call updateStorage with CONVERTSYSTEM_RESPONSE', () => {
    // Arrange
    const response = ConvertOptionReturnCodes.Success;

    // Act
    controller.convertOptionResult(response);

    // Assert
    expect(localStorage.updateStorage).toHaveBeenCalledWith(GlobalConstants.CONVERT_SYSTEM_RESPONSE, response);
  });
});
