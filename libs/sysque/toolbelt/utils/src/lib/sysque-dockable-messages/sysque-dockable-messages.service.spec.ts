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

    it('should set and get StructureSelectionMissing', () => {
        expect(service).toBeTruthy();
        service.setStructureSelectionMissing(true);
        let result = service.getStructureSelectionMissing();
        expect(result).toEqual(true);
    
        service.setStructureSelectionMissing(false);
        result = service.getStructureSelectionMissing();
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

    it('should set and get ConduitSelectionNominalSize', () => {
        expect(service).toBeTruthy();
        service.setConduitSelectionNominalSize(true);
        let result = service.getConduitSelectionNominalSize();
        expect(result).toEqual(true);
    
        service.setConduitSelectionNominalSize(false);
        result = service.getConduitSelectionNominalSize();
        expect(result).toEqual(false);
    });

    it('should set and get SystemSelectionRequired', () => {
        expect(service).toBeTruthy();
        service.setSystemSelectionRequired(true);
        let result = service.getSystemSelectionRequired();
        expect(result).toEqual(true);
    
        service.setSystemSelectionRequired(false);
        result = service.getSystemSelectionRequired();
        expect(result).toEqual(false);
    });

    it('should set and get FittingsOrStraightsSelectionRequired', () => {
        expect(service).toBeTruthy();
        service.setFittingsOrStraightsSelectionRequired(true);
        let result = service.getFittingsOrStraightsSelectionRequired();
        expect(result).toEqual(true);
    
        service.setFittingsOrStraightsSelectionRequired(false);
        result = service.getFittingsOrStraightsSelectionRequired();
        expect(result).toEqual(false);
    });

    it('should set and get CodeCheckingExceedingMaximumAngle', () => {
        expect(service).toBeTruthy();
        service.setCodeCheckingExceedingMaximumAngle(true,1,2);
        let result = service.getCodeCheckingExceedingMaximumAngle();
        expect(result).toEqual([true,[1,2]]);
    
        service.setCodeCheckingExceedingMaximumAngle(false,1,2);
        result = service.getCodeCheckingExceedingMaximumAngle();
        expect(result).toEqual([false,[1,2]]);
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
});
