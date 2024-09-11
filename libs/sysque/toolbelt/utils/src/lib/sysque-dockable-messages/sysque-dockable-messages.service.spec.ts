/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { DockableMessagesService } from './sysque-dockable-messages.service';

describe('DockableMessagesService', () => {
    let service: DockableMessagesService;

    beforeEach(() => {
        service = TestBed.inject(DockableMessagesService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
    it('should set and get SelectionMismatchCodeChecking', () => {
        expect(service).toBeTruthy();
        service.setSelectionMismatchCodeChecking(true);
        let result = service.getSelectionMismatchCodeChecking();
        expect(result).toEqual(true);

        service.setSelectionMismatchCodeChecking(false);
        result = service.getSelectionMismatchCodeChecking();
        expect(result).toEqual(false);
    });

    it('should set and get InvalidSelection', () => {
        expect(service).toBeTruthy();
        service.setInvalidSelection(true);
        let result = service.getInvalidSelection();
        expect(result).toEqual(true);

        service.setInvalidSelection(false);
        result = service.getInvalidSelection();
        expect(result).toEqual(false);
    });

    it('should set and get SelectionMismatchConduits', () => {
        expect(service).toBeTruthy();
        service.setSelectionMismatchConduits(true);
        let result = service.getSelectionMismatchConduits();
        expect(result).toEqual(true);

        service.setSelectionMismatchConduits(false);
        result = service.getSelectionMismatchConduits();
        expect(result).toEqual(false);
    });

    it('should set and get SpecificationMissing', () => {
        expect(service).toBeTruthy();
        service.setSpecificationMissing(true);
        let result = service.getSpecificationMissing();
        expect(result).toEqual(true);

        service.setSpecificationMissing(false);
        result = service.getSpecificationMissing();
        expect(result).toEqual(false);
    });

    it('should set and get SelectionMismatchEquipment', () => {
        expect(service).toBeTruthy();
        service.setSelectionMismatchEquipment(true);
        let result = service.getSelectionMismatchEquipment();
        expect(result).toEqual(true);

        service.setSelectionMismatchEquipment(false);
        result = service.getSelectionMismatchEquipment();
        expect(result).toEqual(false);
    });

    it('should set and get FamilyNotExists', () => {
        expect(service).toBeTruthy();
        service.setFamilyNotExists(true);
        let result = service.getFamilyNotExists();
        expect(result).toEqual(true);

        service.setFamilyNotExists(false);
        result = service.getFamilyNotExists();
        expect(result).toEqual(false);
    });

    it('should set and get WireFillSpecInformationNotAvailable', () => {
        expect(service).toBeTruthy();
        service.setWireFillSpecInformationNotAvailable(true);
        let result = service.getWireFillSpecInformationNotAvailable();
        expect(result).toEqual(true);

        service.setWireFillSpecInformationNotAvailable(false);
        result = service.getWireFillSpecInformationNotAvailable();
        expect(result).toEqual(false);
    });

    it('should set and get CommentsOrConduitIdMissing', () => {
        expect(service).toBeTruthy();
        service.setCommentsOrConduitIdMissing(true);
        let result = service.getCommentsOrConduitIdMissing();
        expect(result).toEqual(true);

        service.setCommentsOrConduitIdMissing(false);
        result = service.getCommentsOrConduitIdMissing();
        expect(result).toEqual(false);
    });

    it('should set and get ConduitFillExceeds40PercentCheckingOrNotError', () => {
        expect(service).toBeTruthy();
        service.setConduitFillExceeds40PercentCheckingOrNotError(true,true);
        let result = service.getConduitFillExceeds40PercentCheckingOrNotError();
        expect(result).toEqual([true,true]);

        service.setConduitFillExceeds40PercentCheckingOrNotError(false,false);
        result = service.getConduitFillExceeds40PercentCheckingOrNotError();
        expect(result).toEqual([false,false]);
    });

    it('should set and get UnableToProcessFittingsError', () => {
        expect(service).toBeTruthy();
        service.setUnableToProcessFittingsError(true);
        let result = service.getUnableToProcessFittingsError();
        expect(result).toEqual(true);

        service.setUnableToProcessFittingsError(false);
        result = service.getUnableToProcessFittingsError();
        expect(result).toEqual(false);
    });

    it('should set and get CodeCheckingExceedingMaximumAngle', () => {
        expect(service).toBeTruthy();
        service.setCodeCheckingExceedingMaximumAngle(true, 1, 2);
        let result = service.getCodeCheckingExceedingMaximumAngle();
        expect(result).toEqual([true, [1, 2]]);

        service.setCodeCheckingExceedingMaximumAngle(false, 1, 2);
        result = service.getCodeCheckingExceedingMaximumAngle();
        expect(result).toEqual([false, [1, 2]]);
    });

    it('should set and get ProcessingApplySystemData', () => {
        expect(service).toBeTruthy();
        service.setProcessingApplySystemData(1);
        let result = service.getProcessingApplySystemData();
        expect(result).toEqual(1);

        service.setProcessingApplySystemData(0);
        result = service.getProcessingApplySystemData();
        expect(result).toEqual(0);
    });

    it('should set and get UpdatingNominalSizeStatus', () => {
        expect(service).toBeTruthy();
        service.setUpdatingNominalSizeStatus(1);
        let result = service.getUpdatingNominalSizeStatus();
        expect(result).toEqual(1);

        service.setUpdatingNominalSizeStatus(0);
        result = service.getUpdatingNominalSizeStatus();
        expect(result).toEqual(0);
    });

    it('should set and get UpdatingExtendedData', () => {
        expect(service).toBeTruthy();
        service.setUpdatingExtendedData(1);
        let result = service.getUpdatingExtendedData();
        expect(result).toEqual(1);

        service.setUpdatingExtendedData(0);
        result = service.getUpdatingExtendedData();
        expect(result).toEqual(0);
    });
});
