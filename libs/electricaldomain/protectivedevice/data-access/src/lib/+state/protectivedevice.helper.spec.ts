import { ProtectiveDevice } from '../../../../../common/data-access/src/lib/common.models';
import { updateCurrentStateProtectiveDevice } from './protectivedevice.helper';
import { ProtectivedeviceState } from './protectivedevice.reducer';

describe('updateCurrentStateProtectiveDevice', () => {
    it('should update the current state for the specified device key', () => {
        const emptyProtectiveDevice = {} as ProtectiveDevice;
        const initialState: ProtectivedeviceState = {
            loaded: false,
            error: null,
            isApplying: false,
            deviceCombinationEntity: {
                currentState: {
                    ocpd: emptyProtectiveDevice,
                    rcd: emptyProtectiveDevice,
                    afdd: emptyProtectiveDevice
                }
            }
        };

        let newState = updateCurrentStateProtectiveDevice(initialState, 'ocpd', null);
        expect(newState.loaded).toBe(true);
        expect(newState.deviceCombinationEntity.currentState.ocpd).toBeNull();
        expect(newState.deviceCombinationEntity.currentState.rcd).toBe(emptyProtectiveDevice);
        expect(newState.deviceCombinationEntity.currentState.afdd).toBe(emptyProtectiveDevice);

        newState = updateCurrentStateProtectiveDevice(newState, 'rcd', null);
        expect(newState.loaded).toBe(true);
        expect(newState.deviceCombinationEntity.currentState.ocpd).toBeNull();
        expect(newState.deviceCombinationEntity.currentState.rcd).toBeNull();
        expect(newState.deviceCombinationEntity.currentState.afdd).toBe(emptyProtectiveDevice);

        newState = updateCurrentStateProtectiveDevice(newState, 'afdd', null);
        expect(newState.loaded).toBe(true);
        expect(newState.deviceCombinationEntity.currentState.ocpd).toBeNull();
        expect(newState.deviceCombinationEntity.currentState.rcd).toBeNull();
        expect(newState.deviceCombinationEntity.currentState.afdd).toBeNull();

        newState = updateCurrentStateProtectiveDevice(newState, 'ocpd', emptyProtectiveDevice);
        expect(newState.loaded).toBe(true);
        expect(newState.deviceCombinationEntity.currentState.ocpd).toBe(emptyProtectiveDevice);
        expect(newState.deviceCombinationEntity.currentState.rcd).toBeNull();
        expect(newState.deviceCombinationEntity.currentState.afdd).toBeNull();
    });
});