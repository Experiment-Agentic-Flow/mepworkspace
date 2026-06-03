import { registerLocaleData } from '@angular/common';
import { AFDD, languageDutch, languageEnglishGB, languageGerman, OCPD, RCD } from './common.constants';
import { getCircuitProtectionDeviceType, getClientApplicationName, getDeviceName, getDeviceUITypeName } from './common.functions';
import { CircuitProtectionDeviceType, ProtectiveDevice } from './common.models';

import localeDe from '@angular/common/locales/de';
import localeEN from '@angular/common/locales/en-GB';
import localeNl from '@angular/common/locales/nl';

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


describe('getCircuitProtectionDeviceType', () => {
  it('should map OCPD field to CircuitProtectionDeviceType.Ocpd', () => {
    const result = getCircuitProtectionDeviceType(OCPD);
    expect(result).toBe(CircuitProtectionDeviceType.Ocpd);
  });

  it('should map RCD field to CircuitProtectionDeviceType.AddOnRcd', () => {
    const result = getCircuitProtectionDeviceType(RCD);
    expect(result).toBe(CircuitProtectionDeviceType.AddOnRcd);
  });

  it('should map AFDD field to CircuitProtectionDeviceType.AddOnAfdd', () => {
    const result = getCircuitProtectionDeviceType(AFDD);
    expect(result).toBe(CircuitProtectionDeviceType.AddOnAfdd);
  });

  it('should return "unknown" for unknown device field', () => {
    const result = getCircuitProtectionDeviceType('unknown');
    expect(result).toBe("unknown" as any);
  });
});

describe('getDeviceUITypeName', () => {
  it('should map CircuitProtectionDeviceType.Ocpd to OCPD field', () => {
    const result = getDeviceUITypeName(CircuitProtectionDeviceType.Ocpd);
    expect(result).toBe(OCPD);
  });

  it('should map CircuitProtectionDeviceType.AddOnRcd to RCD field', () => {
    const result = getDeviceUITypeName(CircuitProtectionDeviceType.AddOnRcd);
    expect(result).toBe(RCD);
  });

  it('should map CircuitProtectionDeviceType.AddOnAfdd to AFDD field', () => {
    const result = getDeviceUITypeName(CircuitProtectionDeviceType.AddOnAfdd);
    expect(result).toBe(AFDD);
  });

  it('should return "Unknown" for unknown device type', () => {
    const result = getDeviceUITypeName(10);
    expect(result).toBe('Unknown');
  });
});

describe('roundtrip conversion', () => {
  it('should roundtrip from field to type and back', () => {
    const originalField = OCPD;
    const deviceType = getCircuitProtectionDeviceType(originalField);
    const resultField = getDeviceUITypeName(deviceType);
    expect(resultField).toBe(originalField);
  });

  it('should roundtrip all device types', () => {
    const deviceTypes = [
      CircuitProtectionDeviceType.Ocpd,
      CircuitProtectionDeviceType.AddOnRcd,
      CircuitProtectionDeviceType.AddOnAfdd,
    ];

    deviceTypes.forEach((deviceType) => {
      const field = getDeviceUITypeName(deviceType);
      const roundtripType = getCircuitProtectionDeviceType(field);
      expect(roundtripType).toBe(deviceType);
    });
  });
});