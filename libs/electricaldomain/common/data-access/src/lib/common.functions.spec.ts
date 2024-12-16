import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { getDeviceName } from './common.functions';
import { ProtectiveDevice } from './common.models';

let translocoService: TranslocoService;

describe('getDeviceName', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                TranslocoTestingModule.forRoot({
                    langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
                }),
            ],
        }).compileComponents();

        translocoService = TestBed.inject(TranslocoService);
    });

    it('should getDeviceName', () => {
        let device = null;
        let deviceName = getDeviceName(device, translocoService);
        expect(deviceName).toBe("");

        device = {
            manufacturer: "M1",
            family: "F1",
            type: "T1",
            protection: "P1",
            rating: 42,
            isAutoRating: true
        } as ProtectiveDevice;
        deviceName = getDeviceName(device, translocoService);
        expect(deviceName).toBe("M1 F1 T1 P1 common.device.auto");

        device.isAutoRating = false;
        deviceName = getDeviceName(device, translocoService);
        expect(deviceName).toBe("M1 F1 T1 P1 42 A");

        device.manufacturer = null;
        deviceName = getDeviceName(device, translocoService);
        expect(deviceName).toBe("F1 T1 P1 42 A");

        device.family = null;
        deviceName = getDeviceName(device, translocoService);
        expect(deviceName).toBe("T1 P1 42 A");

        device.type = null;
        deviceName = getDeviceName(device, translocoService);
        expect(deviceName).toBe("P1 42 A");

        device.protection = null;
        deviceName = getDeviceName(device, translocoService);
        expect(deviceName).toBe("");

        device.isAutoRating = true;
        deviceName = getDeviceName(device, translocoService);
        expect(deviceName).toBe("");
    });
});