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

export const ROUTE_PATTERNS = [
  { regex: /\/cable\/([^/]+)\/([^/]+)\/protection/ },
  { regex: /\/db\/([^/]+)\/([^/]+)\/incomerprotection/ },
  { regex: /\/supply\/([^/]+)\/([^/]+)\/protection/ },
  { regex: /\/pd\/combination\/([^/]+)\/([^/]+)\/([^/]+)/ },
  { regex: /\/pd\/ocpd\/([^/]+)\/([^/]+)\/([^/]+)/ },
  { regex: /\/pd\/addonrcd\/([^/]+)\/([^/]+)\/([^/]+)/ },
  { regex: /\/pd\/addonafdd\/([^/]+)\/([^/]+)\/([^/]+)/ },
];