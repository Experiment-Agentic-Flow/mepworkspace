import { TestBed } from '@angular/core/testing';
import { ProtectivedeviceSaveService } from './protectivedevice-save-service';

jest.mock('@hcworkspace/shared/platform/gainsight/model', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('ProtectivedeviceSaveService', () => {
    let service: ProtectivedeviceSaveService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(ProtectivedeviceSaveService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should emitSaveProtectionEvent', () => {
        let saveProtectionEventSpy = jest.spyOn(service.saveProtectionEvent, 'emit');
        service.emitSaveProtectionEvent();
        expect(saveProtectionEventSpy).toHaveBeenCalled();
    });
});