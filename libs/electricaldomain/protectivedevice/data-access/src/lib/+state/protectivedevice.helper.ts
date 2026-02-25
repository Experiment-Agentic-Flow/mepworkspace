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
  {
    regex: /\/cable\/([^/]+)\/([^/]+)\/protection/,
    context: 'Select command has been called for Protective Device (Cable)',
  },
  {
    regex: /\/db\/([^/]+)\/([^/]+)\/incomerprotection/,
    context: 'Select command has been called for Protective Device (Distribution Board)',
  },
  {
    regex: /\/supply\/([^/]+)\/([^/]+)\/protection/,
    context: 'Select command has been called for Protective Device (Supply)',
  },
  {
    regex: /\/pd\/combination\/([^/]+)\/([^/]+)\/([^/]+)/,
    context: 'Select command has been called for Protective Device (Combination)',
  },
  {
    regex: /\/pd\/ocpd\/([^/]+)\/([^/]+)\/([^/]+)/,
    context: 'Select command has been called for Protective Device (AddOnOcpd)',
  },
  {
    regex: /\/pd\/addonrcd\/([^/]+)\/([^/]+)\/([^/]+)/,
    context: 'Select command has been called for Protective Device (AddOnRcd)',
  },
  {
    regex: /\/pd\/addonafdd\/([^/]+)\/([^/]+)\/([^/]+)/,
    context: 'Select command has been called for Protective Device (AddOnAfdd)',
  },
];