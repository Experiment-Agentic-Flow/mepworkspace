import { getDeviceName } from './common.functions';
import { ProtectiveDevice } from './common.models';

describe('getDeviceName', () => {
    it('should getDeviceName', () => {
        let device = null;
        let deviceName = getDeviceName(device, "Auto");
        expect(deviceName).toBe("");

        device = {
            manufacturer: null,
            family: null,
            type: null,
            protection: null,
            rating: 42,
            isAutoRating: false
        } as ProtectiveDevice;
        deviceName = getDeviceName(device, "Auto");
        expect(deviceName).toBe("42 A");

        device.manufacturer = "M1";
        device.family = "F1";
        device.type = "T1";
        device.protection = "P1";
        device.isAutoRating = false;
        deviceName = getDeviceName(device, "Auto");
        expect(deviceName).toBe("M1 F1 T1 P1 42 A");

        device.manufacturer = null;
        deviceName = getDeviceName(device, "Auto");
        expect(deviceName).toBe("F1 T1 P1 42 A");

        device.family = null;
        deviceName = getDeviceName(device, "Auto");
        expect(deviceName).toBe("T1 P1 42 A");

        device.type = null;
        deviceName = getDeviceName(device, "Auto");
        expect(deviceName).toBe("P1 42 A");

        device.protection = null;
        deviceName = getDeviceName(device, "Auto");
        expect(deviceName).toBe("42 A");

        device.isAutoRating = true;
        deviceName = getDeviceName(device, "Auto");
        expect(deviceName).toBe("Auto");
    });
});