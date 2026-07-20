/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyIdComponent } from './apply-id.component';
import { FormsModule } from '@angular/forms';
import { DxButtonComponent } from 'devextreme-angular';
import { ApplyIdInfo } from '../../../models/apply-id-model';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../../../models/apply-id-return-codes';
import { of } from 'rxjs';
import { APPLY_ID_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/apply-id-facade-interface';
import { ActivatedRoute } from '@angular/router';
import { GlobalConstants } from '../../../constants/global-constants';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { AlertModule } from '../../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';

describe('ApplyIdComponent', () => {
  let component: ApplyIdComponent;
  let fixture: ComponentFixture<ApplyIdComponent>;
  let mockActivatedRoute;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  const mockApplyIdFacade = {
    windowResize: jest.fn(),
    validateApplySelection: jest.fn().mockReturnValue(of(true)),
    applyIdClick: jest.fn(),
  };

  beforeEach(async () => {
    mockActivatedRoute = {
      data: of({ isConduitIdDialog: true }),
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    await TestBed.configureTestingModule({
      declarations: [ApplyIdComponent, MockComponent(DxButtonComponent)],
      imports: [CommonModule, FormsModule, SysqueFrameModule, AlertModule],
      providers: [
        { provide: APPLY_ID_FACADE_TOKEN, useValue: mockApplyIdFacade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ApplyIdComponent);
    component = fixture.componentInstance;
    component.data = new ApplyIdInfo();
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should set textId and componentTitle for Conduit ID dialog', () => {
    // Act
    component.ngOnInit();

    // Assert
    expect(component.data.textId).toEqual(GlobalConstants.ConduitId);
    expect(component.componentTitle).toEqual(GlobalConstants.APPLY_CONDUIT_ID_DIALOG);
  });

  it('should set textId and componentTitle for Equipment / Device ID dialog', () => {
    // Arrange
    mockActivatedRoute.data = of({ isConduitIdDialog: false });
    fixture = TestBed.createComponent(ApplyIdComponent);
    component = fixture.componentInstance;

    // Act
    fixture.detectChanges();

    // Assert
    expect(component.data.textId).toEqual(GlobalConstants.EquipmentDeviceId);
    expect(component.componentTitle).toEqual(GlobalConstants.APPLY_EQUIPMENT_DEVICE_ID_DIALOG);
  });

  it('should add an event listener for storage events on initialization', () => {
    // Arrange
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');

    // Act
    createComponent();

    // Assert
    expect(addEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should disable the apply button if the id is empty', () => {
    // Arrange
    createComponent();
    component.id = '';

    // Act
    component.validateApplyButton();

    // Assert
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should disable the apply button if the id is white space', () => {
    // Arrange
    createComponent();
    component.id = ' ';
    // Act
    component.validateApplyButton();

    // Assert
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should disable the apply button if the id is null', () => {
    // Arrange
    createComponent();
    component.id = null;

    // Act
    component.validateApplyButton();

    // Assert
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should emit the close event and set the visible property to false', () => {
    // Arrange
    createComponent();
    jest.spyOn(component.close, 'emit');

    // Act
    component.closeWindow();

    // Assert
    expect(component.close.emit).toHaveBeenCalled();
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });

  it('should call the validateApplyButton method', () => {
    // Arrange
    createComponent();
    jest.spyOn(component, 'validateApplyButton');

    // Act
    component.onUserInputChanged();

    // Assert
    expect(component.validateApplyButton).toHaveBeenCalled();
  });

  it('should hide alert when Apply button is enabled', () => {
    // Arrange
    createComponent();
    component.id = '123';

    // Act
    component.validateApplyButton();

    // Assert
    expect(component.warningMessage).toEqual('');
  });

  it('should show alert when showAlert is called', () => {
    // Arrange
    createComponent();
    const message = 'Please enter a valid ID';

    // Act
    component.showAlert(message, AlertStatus.Info);

    // Assert
    expect(component.warningMessage).toEqual(message);
    expect(component.alertStatus).toEqual(AlertStatus.Info);
  });

  it('should hide alert when hideAlert is called', () => {
    // Arrange
    createComponent();

    // Act
    component.hideAlert();

    // Assert
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.ValidSelection', () => {
    // Arrange
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyConduitIdReturnCodes.ValidSelection));
    createComponent();

    // Act
    component.verifySelection();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(false);
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.ValidSelection', () => {
    // Arrange
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.ValidSelection));
    createComponent();

    // Act
    component.verifySelection();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(false);
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.NoSelection', () => {
    // Arrange
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyConduitIdReturnCodes.NoSelection));
    createComponent();

    // Act
    component.verifySelection();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('Selection invalid, please select something.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.NoSelection', () => {
    // Arrange
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.NoSelection));
    createComponent();

    // Act
    component.verifySelection();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('Selection invalid, please select something.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.NoConduitSelection', () => {
    // Arrange
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyConduitIdReturnCodes.NoConduitSelection));
    createComponent();

    // Act
    component.verifySelection();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('Selection invalid, please select conduit selection.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection', () => {
    // Arrange
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection));
    createComponent();

    // Act
    component.verifySelection();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('Selection invalid, please select equipment or device selection.');
  });

  it('should apply id vewy if it was called ', () => {
    // Arrange
    createComponent();
    component.id = 'test';
    const spy = jest.spyOn(mockApplyIdFacade, 'applyIdClick');

    // Act
    component.applyId();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should handle storage event correctly for ApplyConduitIdReturnCodes', () => {
    // Arrange
    createComponent();
    const event = new StorageEvent('storage', {
      key: 'applyIdResponse',
      newValue: JSON.stringify(ApplyConduitIdReturnCodes.Success),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual('Conduit ID successfully applied.');
  });

  it('should handle storage event correctly for ApplyEquipmentDeviceIdReturnCodes', () => {
    // Arrange
    createComponent();
    const event = new StorageEvent('storage', {
      key: 'applyIdResponse',
      newValue: JSON.stringify(ApplyEquipmentDeviceIdReturnCodes.Success),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual('Equipment/Device ID successfully applied.');
  });

  it('should handle storage event correctly for ApplyConduitIdReturnCodes', () => {
    // Arrange
    createComponent();
    const event = new StorageEvent('storage', {
      key: 'applyIdResponse',
      newValue: JSON.stringify(ApplyConduitIdReturnCodes.NoSelection),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual(GlobalConstants.SelectionInvalidSelectSomething);
  });

  it('should handle storage event correctly for ApplyConduitIdReturnCodes', () => {
    // Arrange
    createComponent();
    const event = new StorageEvent('storage', {
      key: 'applyIdResponse',
      newValue: JSON.stringify(ApplyConduitIdReturnCodes.NoConduitSelection),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual(GlobalConstants.SelectionInvalidSelectConduit);
  });

  it('should handle storage event correctly for ApplyEquipmentDeviceIdReturnCodes', () => {
    // Arrange
    createComponent();
    const event = new StorageEvent('storage', {
      key: 'applyIdResponse',
      newValue: JSON.stringify(ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual(GlobalConstants.SelectionInvalidSelectEquipment);
  });
});
