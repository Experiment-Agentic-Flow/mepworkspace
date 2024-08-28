import { ProtectiveDevice } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceState } from './protectivedevice.reducer';

export const updateCurrentStateProtectiveDevice = (state: ProtectivedeviceState, deviceKey: string, protectiveDevice: ProtectiveDevice | null) => ({
    ...state,
    loaded: true,
    deviceCombinationEntity: {
        ...state.deviceCombinationEntity,
        currentState: {
            ...state.deviceCombinationEntity?.currentState,
            [deviceKey]: protectiveDevice
        }
    }
});