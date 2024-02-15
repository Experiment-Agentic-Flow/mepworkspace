import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConvertOptionsComponent } from './convert-options.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { ConvertOptions } from '../../../models/convert-options-info';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { DxButtonModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { ConvertSystemInfo } from '../../../models/convertsystemInfo';
import { LocalStorageService } from '../../../../../../utils/src/lib/local-storage/local-storage.service';

import { ConvertOptionReturnCodes } from '../../../models/placecoupling-return-codes';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { PanelDetails } from '../../../models/panel-detail';
import { ConvertOptionState } from '../../../models/convert-option-state';
describe('ConvertOptionsComponent', () => {
  let component: ConvertOptionsComponent;
  let fixture: ComponentFixture<ConvertOptionsComponent>;
  let convertSystemInfo: ConvertSystemInfo;
  let localStorageService: LocalStorageService;
  let numberBoxItems: SysqueNumberBoxVM;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConvertOptionsComponent, SysqueAlertComponent],
      imports: [DxPopupModule, DxButtonModule, DxTemplateModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [LocalStorageService],
    }).compileComponents();

    fixture = TestBed.createComponent(ConvertOptionsComponent);
    localStorageService = TestBed.inject(LocalStorageService);
    component = fixture.componentInstance;
    const data = new ConvertOptions();
    component.dockedState == new SysqueElectricalState();
    component.convertOptionState = new ConvertOptionState();
    data.systemName = 'My System';
    component.data = data;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    component.localStorageService.getStorage = jest.fn().mockReturnValue(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(component).toBeTruthy();
  });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });

  it('should show alert window', () => {
    component.showAlert();
    expect(component.warningMessage).toBe(
      '<span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>'
    );
  });

  it('should get update retain checkbox state', () => {
    component.onRetainValueChanged({ detail: true });
    expect(component.isRetain).toBe(true);
  });

  it('should get update ignore checkbox state', () => {
    component.onIgonreValueChanged({ detail: true });
    expect(component.isIgnore).toBe(true);
  });

  it('should save and close window', () => {
    component.savedata({ event: true });
    expect(component.visible).toBeFalsy();
  });

  it('should show button content as Place', () => {
    fixture.detectChanges();
    component.componentTitle = GlobalConstants.CONVERT_OPTION_TITLE;
    component.getButtonContent();
    expect(component.btnContent).toBe(GlobalConstants.Place);
  });

  it('should initialize data', () => {
    component.convertSystemInfo = new ConvertSystemInfo();
    component.convertSystemInfo.SystemName = 'Test System';
    component.convertSystemInfo.IsIgnoreChecked = true;
    (component.convertSystemInfo.IsRetainChecked = false), (component.convertSystemInfo.ShowLabel = true);
    component.dockedState = new SysqueElectricalState();

    component.dockedState.selectedSystem = 'Test System';

    jest.spyOn(component.messageHandler, 'sendRequest').mockReturnValue({ convertSystemInfo });
    const setItemSpy = jest.spyOn(component.localStorageService, 'updateStorage');
    component.localStorageService.updateStorage(GlobalConstants.CONVERTSYSTEM_RESPONSE, '');

    component.initializeData();
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.CONVERTSYSTEM_RESPONSE, '');

    component.localStorageService.updateStorage(GlobalConstants.PLACECOUPLING_RESPONSE, '');
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.PLACECOUPLING_RESPONSE, '');

    component.localStorageService.updateStorage(GlobalConstants.MSG_TITLE, '');
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, '');

    component.localStorageService.updateStorage(GlobalConstants.MSG_CONTENT, '');
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, '');
  });

  it('should show the alert  message for not selected fitting', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoSelection),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('Please Select at least one FabConduit.');
  });

  it('should show the alert  message for not supported fitting', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoFittingSupport),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('Some Fittings do not support Convert System functionality.');
  });

  it('should show the alert  message for conduit type required fitting', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.ConduitTypeRequired),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('This Fab Conduit Type is not Available.');
  });

  it('should show the alert  message for no selection cabletray fitting', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoSelectionCt),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('Please select at least one CableTray.');
  });

  it('should show the alert  message for cableTray type required fitting', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTrayTypeRequired),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('This CableTray Type is not Available.');
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTraySizeMismatch),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('CableTray Size not found for the Selected System.');
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.Success),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('');
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_CONTENT,
      newValue: JSON.stringify(ConvertOptionReturnCodes.None),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('');
  });

  it('should handle storage event for PlaceCouplingResponse', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.PLACECOUPLING_RESPONSE,
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTraySizeMismatch),
    });

    component.localStorageService.updateStorage(GlobalConstants.PLACECOUPLING_RESPONSE, '');
    component.handleStorageEvent(event);
    expect(component.msgcontent).toEqual('CableTray Size not found for the Selected System.');
  });

  it('should handle storage event for PlaceCouplingResponse', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.PLACECOUPLING_RESPONSE,
      newValue: JSON.stringify(''),
    });

    component.localStorageService.updateStorage('PlaceCouplingResponse', '');
    component.handleStorageEvent(event);
    expect(component.msgcontent).toEqual('');
  });

  it('should update response for other cases', () => {
    const response = {};
    jest.spyOn(component.service, 'onShowWindow');
    jest.spyOn(component, 'initializeData');
    component.updateResponse(response);
    expect(component.service.onShowWindow).toHaveBeenCalled();
    expect(component.initializeData).toHaveBeenCalled();
  });

  it('should update response for NoSelection', () => {
    const response = ConvertOptionReturnCodes.NoSelection;
    component.localStorageService.getStorage = jest.fn().mockReturnValue(GlobalConstants.CONVERT_OPTION_TITLE);
    const getItemSpy = jest.spyOn(component.localStorageService, 'getStorage');
    const setItemSpy = jest.spyOn(component.localStorageService, 'updateStorage');
    component.updateResponse(response);
    expect(component.componentAlertTitle).toEqual(
      component.localStorageService.getStorage(GlobalConstants.CONVERT_OPTION_TITLE)
    );
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, component.componentAlertTitle);
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, 'Please Select at least one System.');
  });

  it('should update response for IsWireMeshAndClearance', () => {
    const response = ConvertOptionReturnCodes.IsWireMeshAndClearance;
    component.localStorageService.getStorage = jest.fn().mockReturnValue(GlobalConstants.CONVERT_OPTION_TITLE);
    const getItemSpy = jest.spyOn(component.localStorageService, 'getStorage');
    const setItemSpy = jest.spyOn(component.localStorageService, 'updateStorage');
    component.updateResponse(response);
    expect(component.componentAlertTitle).toEqual(
      component.localStorageService.getStorage(GlobalConstants.CONVERT_OPTION_TITLE)
    );
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, component.componentAlertTitle);
    expect(setItemSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, 'Selected structure does not support.');
  });

  it('should update response for other cases', () => {
    const response = 'other response';
    component.service.onShowWindow = jest.fn();
    component.initializeData = jest.fn();
    component.updateResponse(response);
    expect(component.service.onShowWindow).toHaveBeenCalled();
    expect(component.initializeData).toHaveBeenCalled();
  });

  it('should get dockable variables', () => {
    const state = new SysqueElectricalState();
    component.localStorageService.updateStorage(GlobalConstants.DOCKED_SYSTEM_STATE, state);
    component.localStorageService.getStorage = jest.fn().mockReturnValue(state);
    component.dockedState = state;
    (component.dockedState.selectedSystem = 'Test System'),
      (component.dockedState.cableTrayNumberText = [
        { value: 1, label: 'Left', isMetric: false },
        { value: 2, label: 'Right', isMetric: false },
      ]),
      (component.dockedState.checkBoxConfigs = [
        { label: 'C1', checked: true },
        { label: 'C2', checked: false },
      ]),
      (component.dockedState.isCableTrayClearance = true),
      (component.dockedState.isCableTrayClearanceNeeded = false),
      (component.dockedState.isHangerNeeded = true),
      (component.dockedState.onlyFittingProcess = false),
      (component.dockedState.projectAndPanelName = ['Project 1', 'Panel 2']),
      (component.dockedState.projectName = 'Project 1'),
      (component.dockedState.wirefillSpec = 'Spec 1'),
      (component.dockedState.selectedCategory = 'Category 1');

    component.GetDockableVariables();

    expect(component.convertOptionState.selectedSystem).toEqual('Test System');
    expect(component.convertOptionState.cableTrayNumberText).toEqual([
      { value: 1, label: 'Left', isMetric: false },
      { value: 2, label: 'Right', isMetric: false },
    ]);
    expect(component.convertOptionState.checkBoxConfigs).toEqual([
      { label: 'C1', checked: true },
      { label: 'C2', checked: false },
    ]);
    expect(component.convertOptionState.isCableTrayClearance).toBe(true);
    expect(component.convertOptionState.isCableTrayClearanceNeeded).toBe(false);
    expect(component.convertOptionState.isHangerNeeded).toBe(true);
    expect(component.convertOptionState.onlyFittingProcess).toBe(false);
    expect(component.convertOptionState.projectAndPanelName).toEqual(['Project 1', 'Panel 2']);
    expect(component.convertOptionState.projectName).toEqual('Project 1');
    expect(component.convertOptionState.wirefillSpec).toEqual('Spec 1');
    expect(component.convertOptionState.selectedCategory).toEqual('Category 1');
  });
});
