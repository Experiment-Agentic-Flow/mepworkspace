/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from "@angular/core/testing";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { FamilyInformationService } from "./family-information.service";
import { AddFamilyInformationReturnCodes } from "../../../../feature/src/lib/models/family-information-model";


describe('FamilyInformationService', () => {

  describe('FamilyInformationService', () => {
    let dotNetRequestMessageService: DotNetRequestMessageService;
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [FamilyInformationService]
      });
      dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
    });

    it('should be created', () => {
      expect(true).toBeTruthy();
    });

    it('should set and get junctionBoxFamilyInformationSaveResponse correctly', () => {
      const service = TestBed.inject(FamilyInformationService);
      service.setJunctionBoxFamilyInformationSaveResponse(AddFamilyInformationReturnCodes.Success);
      expect(service.getJunctionBoxFamilyInformationSaveResponse()).toEqual(AddFamilyInformationReturnCodes.Success);
    });

    it('should call sendRequest of DotNetRequestMessageService when getAddFamilyInformationDialogType is called', () => {
      const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
      const service = TestBed.inject(FamilyInformationService);
      service.getAddFamilyInformationDialogType({} as any);
      expect(spy).toHaveBeenCalled();
    });

    it('should return OK when getAddFamilyInformationDialogType is called', () => {
      const service = TestBed.inject(FamilyInformationService);
      service.getAddFamilyInformationDialogType({} as any).subscribe((res) => {
        expect(res).toBe('OK');
      });
    });

    it('should call sendRequest of DotNetRequestMessageService when saveFamilyInformationInXml is called', () => {
      const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
      const service = TestBed.inject(FamilyInformationService);
      service.saveFamilyInformationInXml({} as any);
      expect(spy).toHaveBeenCalled();
    });

    it('should return OK when saveFamilyInformationInXml is called', () => {
      const service = TestBed.inject(FamilyInformationService);
      service.saveFamilyInformationInXml({} as any).subscribe((res) => {
        expect(res).toBe(0);
      });
    });

    it('should call sendRequest of DotNetRequestMessageService when saveJunctionBoxFamilyInformationInXml is called', () => {
      const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
      const service = TestBed.inject(FamilyInformationService);
      service.saveJunctionBoxFamilyInformationInXml({} as any);
      expect(spy).toHaveBeenCalled();
    });

    it('should call sendRequest of DotNetRequestMessageService when changeDialogDimensions is called', () => {
      const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
      const service = TestBed.inject(FamilyInformationService);
      service.changeDialogDimensions(10);
      expect(spy).toHaveBeenCalled();
    });

    it('should return OK when changeDialogDimensions is called', () => {
      const service = TestBed.inject(FamilyInformationService);
      service.changeDialogDimensions(10).subscribe((res) => {
        expect(res).toBe('OK');
      });
    });

    it('should return OK when getPdfLocationPath is called', () => {
      const service = TestBed.inject(FamilyInformationService);
      service.getPdfLocationPath().subscribe((res) => {
        expect(res).toBe('OK');
      });
    });

    it('should return OK when openPdfFile is called', () => {
      const service = TestBed.inject(FamilyInformationService);
      service.openPdfFile('path').subscribe((res) => {
        expect(res).toBe(0);
      });
    });

    it('should call sendRequest of DotNetRequestMessageService when closeWindow is called', () => {
      const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue('OK');
      const service = TestBed.inject(FamilyInformationService);
      service.sendClosePopupAction();
      expect(spy).toHaveBeenCalled();
    });

  });

});

