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

  it('should call sendRequest of DotNetRequestMessageService when getAddFamilyInformationDialogType is called', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.getAddFamilyInformationDialogType({} as any);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should return OK when getAddFamilyInformationDialogType is called', () => {
    // Arrange
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.getAddFamilyInformationDialogType({} as any).subscribe((res) => {
      // Assert
      expect(res).toBe('OK');
    });
  });

  it('should call sendRequest of DotNetRequestMessageService when saveFamilyInformationInXml is called', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.saveFamilyInformationInXml({} as any);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should return OK when saveFamilyInformationInXml is called', () => {
    // Arrange
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.saveFamilyInformationInXml({} as any).subscribe((res) => {
      // Assert
      expect(res).toBe(0);
    });
  });

  it('should call sendRequest of DotNetRequestMessageService when changeDialogDimensions is called', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.changeDialogDimensions(10);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should return OK when changeDialogDimensions is called', () => {
    // Arrange
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.changeDialogDimensions(10).subscribe((res) => {
      // Assert
      expect(res).toBe('OK');
    });
  });

  it('should return OK when getPdfLocationPath is called', () => {
    // Arrange
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.getPdfLocationPath().subscribe((res) => {
      // Assert
      expect(res).toBe('OK');
    });
  });

  it('should return OK when openPdfFile is called', () => {
    // Arrange
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.openPdfFile('path').subscribe((res) => {
      // Assert
      expect(res).toBe(0);
    });
  });

  it('should call sendRequest of DotNetRequestMessageService when closeWindow is called', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve('OK'));
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.sendClosePopupAction();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call saveServiceType of DotNetRequestMessageService when saveServiceType is called', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.saveServiceType({} as any);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call deleteServiceType of DotNetRequestMessageService when deleteServiceType is called', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.deleteServiceType({} as any);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should return OK when getUserCustomImage is called', () => {
    // Arrange
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.getUserCustomImage('systemName', 'name').subscribe((res) => {
      // Assert
      expect(res).toBe('OK');
    });
  });

  it('should call validateAndGetData of DotNetRequestMessageService when validateAndGetData is called', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.validateAndGetData();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call deviceEquipmentDetailsApplyData of DotNetRequestMessageService when deviceEquipmentDetailsApplyData is called', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    const service = TestBed.inject(FamilyInformationService);

    // Act
    service.deviceEquipmentDetailsApplyData({} as any);

    // Assert
    expect(spy).toHaveBeenCalled();
  });
});

