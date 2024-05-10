/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { AddFittingsReceiveController } from "./add-fittings-receive-controller";

describe('AddFittingsReceiveController', () => {
    let localStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
        updateDispatchLocalStorage: jest.fn(),
    });
    let controller: AddFittingsReceiveController;

    beforeEach(() => {
        controller = new AddFittingsReceiveController(localStorageService);
    });

    it('should call updateDispatchLocalStorage of LocalStorageService when CableTrayFamilyInformationResult is called', () => {
        const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

        controller.CableTrayFamilyInformationResult({} as any);

        expect(spy).toHaveBeenCalled();
    });

    it('should call updateDispatchLocalStorage of LocalStorageService when ConduitFamilyInformationResult is called', () => {
        const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

        controller.ConduitFamilyInformationResult({} as any);

        expect(spy).toHaveBeenCalled();
    });
});