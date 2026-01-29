import { registerLocaleData } from '@angular/common';
import { getClientApplicationName, getDeviceName } from './common.functions';
import { ProtectiveDevice } from './common.models';
import { languageGerman, languageEnglishGB, languageDutch } from './common.constants';

import localeDe from '@angular/common/locales/de';
import localeEN from '@angular/common/locales/en-GB';
import localeNl from '@angular/common/locales/nl';

jest.mock('../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

function withLocale<T>(locale: string, testFn: () => T): T {
    const originalToLocaleString = Number.prototype.toLocaleString;
    Number.prototype.toLocaleString = function() {
        return originalToLocaleString.call(this, locale);
    };

    try {
        return testFn();
    } finally {
        Number.prototype.toLocaleString = originalToLocaleString;
    }
}

function createTestDevice(rating: number = 4002.5): ProtectiveDevice {
    return {
        manufacturer: "M1",
        family: "F1",
        type: "T1",
        protection: "P1",
        rating,
        isAutoRating: false
    } as ProtectiveDevice;
}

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

    it('should format decimal separator as comma for de', () => {
        const locale = languageGerman;
        registerLocaleData(localeDe, locale);
        
        const device = createTestDevice();

        withLocale(locale, () => {
            const deviceName = getDeviceName(device, "Auto");
            expect(deviceName).toBe("M1 F1 T1 P1 4.002,5 A");
        });
    });

    it('should format decimal separator as point for en-GB', () => {
        const locale = languageEnglishGB;
        registerLocaleData(localeEN, locale);
        
        const device = createTestDevice();

        withLocale(locale, () => {
            const deviceName = getDeviceName(device, "Auto");
            expect(deviceName).toBe("M1 F1 T1 P1 4,002.5 A");
        });
    });

    it('should format decimal separator as comma for nl', () => {
        const locale = languageDutch;
        registerLocaleData(localeNl, locale);
        
        const device = createTestDevice();

        withLocale(locale, () => {
            const deviceName = getDeviceName(device, "Auto");
            expect(deviceName).toBe("M1 F1 T1 P1 4.002,5 A");
        });
    });
    it('should include calculatedNominalRating in the name when provided and isAutoRating is true', () => {
        const auto = "Auto";
        const device = {
            manufacturer: "M1",
            family: "F1",
            type: "T1",
            protection: "P1",
            rating: 42,
            isAutoRating: true
        } as ProtectiveDevice;
        const deviceName = getDeviceName(device, auto, 123.45);
        expect(deviceName).toBe("M1 F1 T1 P1 Auto (123.45 A)");
    });
});

describe("getClientApplicationName", () => {
  it('should return "Nova" for "nova" configuration key', () => {
    expect(getClientApplicationName("nova")).toBe("Nova");
  });

  it("should return empty string for unknown configuration key", () => {
    expect(getClientApplicationName("unknown")).toBe("unknown");
    expect(getClientApplicationName("")).toBe("");
  });

  it("should be case-sensitive", () => {
    expect(getClientApplicationName("Nova")).toBe("Nova");
    expect(getClientApplicationName('NOVA')).toBe('NOVA');
  });
});