import { getDeviceName } from './common.functions';
import { ProtectiveDevice } from './common.models';

describe('getDeviceName', () => {
    it('should getDeviceName', () => {
        const auto = "Auto";
        let device = null;
        let deviceName = getDeviceName(device, auto);
        expect(deviceName).toBe("");

        device = {
            manufacturer: "M1",
            family: "F1",
            type: "T1",
            protection: "P1",
            rating: 42,
            isAutoRating: true
        } as ProtectiveDevice;
        deviceName = getDeviceName(device, auto);
        expect(deviceName).toBe("M1 F1 T1 P1 Auto");

        device.isAutoRating = false;
        deviceName = getDeviceName(device, auto);
        expect(deviceName).toBe("M1 F1 T1 P1 42 A");

        device.manufacturer = null;
        deviceName = getDeviceName(device, auto);
        expect(deviceName).toBe("F1 T1 P1 42 A");

        device.family = null;
        deviceName = getDeviceName(device, auto);
        expect(deviceName).toBe("T1 P1 42 A");

        device.type = null;
        deviceName = getDeviceName(device, auto);
        expect(deviceName).toBe("P1 42 A");

        device.protection = null;
        deviceName = getDeviceName(device, auto);
        expect(deviceName).toBe("");

        device.isAutoRating = true;
        deviceName = getDeviceName(device, auto);
        expect(deviceName).toBe("");
    });
});