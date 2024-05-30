/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ApplyIdComponent } from './apply-id.component';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { ApplyIdInfo } from '../../../models/apply-id-model';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../../../models/apply-id-return-codes';
import { of } from 'rxjs';
import { APPLY_ID_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/apply-id-facade';
import { ActivatedRoute } from '@angular/router';
import { GlobalConstants } from '../../../constants/global-constants';

describe('ApplyIdComponent', () => {
  let component: ApplyIdComponent;
  let fixture: ComponentFixture<ApplyIdComponent>;
  let mockActivatedRoute;
  const mockApplyIdFacade = {
    windowResize: jest.fn(),
    validateApplySelection: jest.fn().mockReturnValue(of(true)),
    applyIdClick: jest.fn(),
  };

  beforeEach(async () => {
    mockActivatedRoute = {
      data: of({ isConduitIdDialog: true })
    };
    await TestBed.configureTestingModule({
      declarations: [ApplyIdComponent],
      imports: [FormsModule, DxButtonModule],
      providers: [
        { provide: APPLY_ID_FACADE_TOKEN, useValue: mockApplyIdFacade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ],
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
    component.ngOnInit();
    expect(component.data.textId).toEqual(GlobalConstants.ConduitId);
    expect(component.componentTitle).toEqual(GlobalConstants.APPLY_CONDUIT_ID_DIALOG);
  });

  it('should set textId and componentTitle for Equipment / Device ID dialog', () => {
    mockActivatedRoute.data = of({ isConduitIdDialog: false });
    fixture = TestBed.createComponent(ApplyIdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.data.textId).toEqual(GlobalConstants.EquipmentDeviceId);
    expect(component.componentTitle).toEqual(GlobalConstants.APPLY_EQUIPMENT_DEVICE_ID_DIALOG);
  });

  it('should add an event listener for storage events on initialization', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    createComponent();
    expect(addEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should disable the apply button if the id is empty', () => {
    createComponent();
    component.id = '';
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should disable the apply button if the id is white space', () => {
    createComponent();
    component.id = ' ';
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should disable the apply button if the id is null', () => {
    createComponent();
    component.id = null;
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should emit the close event and set the visible property to false', () => {
    createComponent();
    jest.spyOn(component.close, 'emit');
    component.closeWindow();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should call the validateApplyButton method', () => {
    createComponent();
    jest.spyOn(component, 'validateApplyButton');
    component.onUserInputChanged();
    expect(component.validateApplyButton).toHaveBeenCalled();
  });

  it('should hide alert when Apply button is enabled', () => {
    createComponent();
    component.id = '123';
    component.validateApplyButton();
    expect(component.warningMessage).toEqual('');
  });

  it('should show alert when showAlert is called', () => {
    createComponent();
    const message = 'Please enter a valid ID';
    const alertType = 'Info';
    component.showAlert(message, alertType);
    expect(component.warningMessage).toEqual(message);
    expect(component.alertType).toEqual(alertType);
  });

  it('should hide alert when hideAlert is called', () => {
    createComponent();
    component.hideAlert();
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.ValidSelection', () => {
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyConduitIdReturnCodes.ValidSelection));
    createComponent();
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(false);
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.ValidSelection', () => {
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.ValidSelection));
    createComponent();
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(false);
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.NoSelection', () => {
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyConduitIdReturnCodes.NoSelection));
    createComponent();
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('Selection invalid, please select something.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.NoSelection', () => {
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.NoSelection));
    createComponent();
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('Selection invalid, please select something.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.NoConduitSelection', () => {
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyConduitIdReturnCodes.NoConduitSelection));
    createComponent();
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('Selection invalid, please select conduit selection.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection', () => {
    const spy = jest
      .spyOn(mockApplyIdFacade, 'validateApplySelection')
      .mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection));
    createComponent();
    component.verifySelection();
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('Selection invalid, please select equipment or device selection.');
  });

  it('should apply id vewy if it was called ', () => {
    createComponent();
    component.id = 'test';
    const spy = jest.spyOn(mockApplyIdFacade, 'applyIdClick');
    component.applyId();
    expect(spy).toHaveBeenCalled();
  });

  it('should handle storage event correctly for ApplyConduitIdReturnCodes', () => {
    createComponent();
    const event = new StorageEvent('storage', {
      key: 'applyIdResponse',
      newValue: JSON.stringify(ApplyConduitIdReturnCodes.Success),
    });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual('Conduit ID successfully applied.');
  });

  it('should handle storage event correctly for ApplyEquipmentDeviceIdReturnCodes', () => {
    createComponent();
    const event = new StorageEvent('storage', {
      key: 'applyIdResponse',
      newValue: JSON.stringify(ApplyEquipmentDeviceIdReturnCodes.Success),
    });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual('Equipment/Device ID successfully applied.');
  });
});
