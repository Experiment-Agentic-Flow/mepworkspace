/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from "@angular/core/testing";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { FamilyInformationService } from "./family-information.service";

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

    it('should call sendRequest of DotNetRequestMessageService when onShowWindow is called', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
        const service = TestBed.inject(FamilyInformationService);
        service.onShowWindow();
        expect(spy).toHaveBeenCalled();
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

}
);

