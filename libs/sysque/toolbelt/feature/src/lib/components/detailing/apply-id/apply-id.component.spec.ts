/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyIdComponent } from './apply-id.component';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { ApplyIdInfo } from '../../../models/apply-id-model';
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from '../../../models/apply-id-return-codes';
import { By } from '@angular/platform-browser';
import { Store } from '@ngrx/store';
import { ApplyIdState } from '../../../+state/apply-id-reducer';
import { of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';

const initialState = {
  validSelection: ApplyConduitIdReturnCodes.ValidSelection,
  applyClickResponse: ApplyConduitIdReturnCodes.Success,
};

describe('ApplyIdComponent', () => {
  let component: ApplyIdComponent;
  let fixture: ComponentFixture<ApplyIdComponent>;
  let store: Store<ApplyIdState>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApplyIdComponent],
      imports: [SysQueSharedUiModule, FormsModule, DxButtonModule],
      providers: [
        provideMockStore({
          initialState,
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(ApplyIdComponent);
    component = fixture.componentInstance;
    component.data = new ApplyIdInfo();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  it('should disable the apply button if the id is empty', () => {
    component.id = '';
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should disable the apply button if the id is white space', () => {
    component.id = ' ';
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });

  it('should disable the apply button if the id is null', () => {
    component.id = null;
    component.validateApplyButton();
    expect(component.isApplyButtonDisabled).toBe(true);
  });
  
  it('should emit the close event and set the visible property to false', () => {
    jest.spyOn(component.close, 'emit');
    component.visible = true;
    component.closeWindow();
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should call the validateApplyButton method', () => {
    jest.spyOn(component, 'validateApplyButton');
    component.onUserInputChanged();
    expect(component.validateApplyButton).toHaveBeenCalled();
  });

  it('should hide alert when Apply button is enabled', () => {
    component.id = '123';
    component.validateApplyButton();
    expect(component.warningMessage).toEqual('');
  });

  it('should show alert when showAlert is called', () => {
    const message = '<b>Hint</b>&nbsp Please enter a valid ID';
    const alertType = 'Info';
    component.showAlert(message, alertType);
    expect(component.warningMessage).toEqual(message);
    expect(component.alertType).toEqual(alertType);
  });

  it('should hide alert when hideAlert is called', () => {
    component.hideAlert();
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.ValidSelection', () => {
    const spy = jest.spyOn(component.store, 'dispatch');
    jest.spyOn(component.store, 'select').mockReturnValue(of(ApplyConduitIdReturnCodes.ValidSelection));
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(false);
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.ValidSelection', () => {
    const spy = jest.spyOn(component.store, 'dispatch');
    jest.spyOn(component.store, 'select').mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.ValidSelection));
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(false);
    expect(component.warningMessage).toEqual('');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.NoSelection', () => {
    const spy = jest.spyOn(component.store, 'dispatch');
    jest.spyOn(component.store, 'select').mockReturnValue(of(ApplyConduitIdReturnCodes.NoSelection));
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('<b>Alert</b>&nbsp Selection invalid, please select something.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.NoSelection', () => {
    const spy = jest.spyOn(component.store, 'dispatch');
    jest.spyOn(component.store, 'select').mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.NoSelection));
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('<b>Alert</b>&nbsp Selection invalid, please select something.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyConduitIdReturnCodes.NoConduitSelection', () => {
    const spy = jest.spyOn(component.store, 'dispatch');
    jest.spyOn(component.store, 'select').mockReturnValue(of(ApplyConduitIdReturnCodes.NoConduitSelection));
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('<b>Alert</b>&nbsp Selection invalid, please select conduit selection.');
  });

  it('should verify selection and message when verifySelection is called and response is ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection', () => {
    const spy = jest.spyOn(component.store, 'dispatch');
    jest.spyOn(component.store, 'select').mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.NoEquipmentDeviceSelection));
    component.verifySelection();
    component.verifySelection();
    expect(spy).toHaveBeenCalled();
    expect(component.invalidSelection).toEqual(true);
    expect(component.warningMessage).toEqual('<b>Alert</b>&nbsp Selection invalid, please select equipment or device selection.');
  });

  it('should apply id and verify message when applyId is called and response is ApplyConduitIdReturnCodes.Success', () => {
    const spy = jest.spyOn(component.store, 'dispatch');
    jest.spyOn(component.store, 'select').mockReturnValue(of(ApplyConduitIdReturnCodes.Success));
    component.applyId();
    expect(spy).toHaveBeenCalled();
    const applyButton = fixture.debugElement.query(By.css('.apply-button'));
    applyButton.triggerEventHandler('click', null);
    expect(spy).toHaveBeenCalled();
    expect(component.warningMessage).toEqual('<b>Success</b>&nbsp Conduit ID successfully applied.');
  });

  it('should apply id and verify message when applyId is called and response is ApplyEquipmentDeviceIdReturnCodes.Success', () => {
    const spy = jest.spyOn(component.store, 'dispatch');
    jest.spyOn(component.store, 'select').mockReturnValue(of(ApplyEquipmentDeviceIdReturnCodes.Success));
    component.applyId();
    expect(spy).toHaveBeenCalled();
    const applyButton = fixture.debugElement.query(By.css('.apply-button'));
    applyButton.triggerEventHandler('click', null);
    expect(spy).toHaveBeenCalled();
    expect(component.warningMessage).toEqual('<b>Success</b>&nbsp Equipment/Device ID successfully applied.');
  });
  
});
