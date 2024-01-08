import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConvertOptionsComponent } from './convert-options.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { ConvertOptions } from '../../../models/convert-options-info';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { DxButtonModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { ConvertSystemInfo } from '../../../models/convertsystemInfo';
import { LocalStorageService } from '../../../../../../utils/src/lib/local-storage/local-storage.service';
import { SystemState } from '../../../models/system-state';
import { ConvertOptionReturnCodes } from '../../../models/placecoupling-return-codes';

describe('ConvertOptionsComponent', () => {
  let component: ConvertOptionsComponent;
  let fixture: ComponentFixture<ConvertOptionsComponent>;
  let convertSystemInfo: ConvertSystemInfo;
  let localStorageService: LocalStorageService;
  let systemState: SystemState = new SystemState();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConvertOptionsComponent, SysqueAlertComponent],
      imports: [DxPopupModule, DxButtonModule, DxTemplateModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [provideMockStore({}), LocalStorageService],
    }).compileComponents();

    fixture = TestBed.createComponent(ConvertOptionsComponent);
    localStorageService = TestBed.inject(LocalStorageService);
    component = fixture.componentInstance;
    const data = new ConvertOptions();

    data.systemName = 'My System';
    component.data = data;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should close window', () => {
    component.closeWindow();
    expect(component.visible).toBeFalsy();
  });

  it('should show alert window', () => {
    component.showAlert();
    expect(component.warningMessage).toBe(
      '<div><strong>Caution</strong><br/><div><span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>'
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

  it('should show button content as Convert', () => {
    fixture.detectChanges();
    component.componentTitle = 'Convert System';
    component.getButtonContent();
    expect(component.btnContent).toBe('Convert');
  });

  it('should initialize data', () => {
    component.convertSystemInfo = new ConvertSystemInfo();
    component.convertSystemInfo.SystemName = 'Test System';
    component.convertSystemInfo.IsIgnoreChecked = true;
    (component.convertSystemInfo.IsRetainChecked = false), (component.convertSystemInfo.ShowLabel = true);
    component.systemState = new SystemState();

    component.systemState.selectedSystem = 'Test System';

    jest.spyOn(component.messageHandler, 'sendRequest').mockReturnValue({ convertSystemInfo });
    const setItemSpy = jest.spyOn(component.localStorageService, 'updateStorage');
    component.localStorageService.updateStorage('ConvertSystemResponse', '');

    component.initializeData();
    expect(setItemSpy).toHaveBeenCalledWith('ConvertSystemResponse', '');

    component.localStorageService.updateStorage('PlaceCouplingResponse', '');
    expect(setItemSpy).toHaveBeenCalledWith('PlaceCouplingResponse', '');

    component.localStorageService.updateStorage('msgTitle', '');
    expect(setItemSpy).toHaveBeenCalledWith('msgTitle', '');

    component.localStorageService.updateStorage('msgContent', '');
    expect(setItemSpy).toHaveBeenCalledWith('msgContent', '');
    const expectedParams = ['InitializeData', [component.systemState]];

    expect(component.messageHandler.sendRequest).toHaveBeenCalledWith(...expectedParams);
  });

  it('should show the alert  message for not selected fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoSelection.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('Please Select at least one FabConduit.');
  });

  it('should show the alert  message for not supported fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoFittingSupport.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('Some Fittings do not support Convert System functionality.');
  });

  it('should show the alert  message for conduit type required fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.ConduitTypeRequired.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('This Fab Conduit Type is not Available.');
  });

  it('should show the alert  message for no selection cabletray fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.NoSelectionCt.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('Please select at least one CableTray.');
  });

  it('should show the alert  message for wireMesh and clearance fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.IsWireMeshAndClearance.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('Selected structure does not support.');
  });

  it('should show the alert  message for cableTray type required fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTrayTypeRequired.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('This CableTray Type is not Available.');
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTraySizeMismatch.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('CableTray Size not found for the Selected System.');
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.Success.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('');
  });

  it('should show the alert  message for cableTray size mismatch fitting', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(ConvertOptionReturnCodes.None.toString()),
    });
    component.showAlertForConvertSystem(event);
    expect(component.msgcontent).toEqual('');
  });

  it('should handle storage event for PlaceCouplingResponse', () => {
    const event = new StorageEvent('storage', {
      key: 'PlaceCouplingResponse',
      newValue: JSON.stringify(ConvertOptionReturnCodes.CableTraySizeMismatch.toString()),
    });

    component.localStorageService.updateStorage('PlaceCouplingResponse', '');
    component.handleStorageEvent(event);
    expect(component.msgcontent).toEqual('CableTray Size not found for the Selected System.');
  });

  it('should handle storage event for PlaceCouplingResponse', () => {
    const event = new StorageEvent('storage', {
      key: 'PlaceCouplingResponse',
      newValue: JSON.stringify(''),
    });

    component.localStorageService.updateStorage('PlaceCouplingResponse', '');
    component.handleStorageEvent(event);
    expect(component.msgcontent).toEqual('');
  });
});
