/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { FamilyInformationService } from './family-information.service';

describe('FamilyInformationService', () => {
  let dotNetRequestMessageService: DotNetRequestMessageService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FamilyInformationService],
    });
    dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
  });

  it('should be created', () => {
    expect(true).toBeTruthy();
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

  it('should call sendRequest of DotNetRequestMessageService when closeWindow is called', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    const service = TestBed.inject(FamilyInformationService);
    service.sendClosePopupAction();
    expect(spy).toHaveBeenCalled();
  });
  it('should call sendRequest of DotNetRequestMessageService when onClickedToOpenProjectData is called', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    const service = TestBed.inject(FamilyInformationService);
    service.onClickedToOpenProjectData('routePath', 10, 20);
    expect(spy).toHaveBeenCalled();
  });

  it('should return OK when onClickedToOpenProjectData is called', () => {
    const service = TestBed.inject(FamilyInformationService);
    service.onClickedToOpenProjectData('routePath', 10, 20).subscribe((res) => {
      expect(res).toBe('OK');
    });
  });
});
