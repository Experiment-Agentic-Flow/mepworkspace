import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfigurationLocationComponent } from './configuration-location.component';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ToolBeltState, initialState } from '../../../+state/tool-belt.reducer';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { CallsService } from '../../../../../../utils/src/lib/backend-calls/calls-backend-service';
const mockMessageService = {
  sendRequest: jest.fn()
};

describe('ConfigurationLocationComponent', () => {
  let component: ConfigurationLocationComponent;
  let fixture: ComponentFixture<ConfigurationLocationComponent>;
  let store: Store<ToolBeltState>;
  let service: CallsService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfigurationLocationComponent, SysqueAlertComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule, SysQueSharedUiModule, StoreModule.forRoot({}),],
      providers: [{ provide: DotNetRequestMessageService, useValue: mockMessageService },
      provideMockStore({ initialState }),
        CallsService]
    }).compileComponents();
    service = TestBed.inject(CallsService);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigurationLocationComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(Store);
    component.data = new ConfigurationLocationInfo();
    fixture.detectChanges();
  });

  afterEach(() => {
    if (fixture) {
      fixture.destroy();
    }
    mockMessageService.sendRequest.mockReset();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should show the alert message when showAlert is called', () => {
    const spy = jest.spyOn(service, 'OnWindowResize');
    const expectedRequest = 'ChangeDimensions';
    const message = "<b>Failure</b>&nbsp Specified path doesn't contain configuration files. Please select another path.";
    component.showAlert(message, AlertType.WarningNextLine);
    expect(spy).toHaveBeenCalledWith(expectedRequest, 350);
    expect(component.warningMessage).toBe(message);
  });

  it('should hide the alert message when hideAlert is called', () => {
    const spy = jest.spyOn(service, 'OnWindowResize');
    const expectedRequest = 'ChangeDimensions';
    component.onDismissClick();
    expect(spy).toHaveBeenCalledWith(expectedRequest, 282);
    expect(component.height).toBe(component.nonAlertHeight);
    expect(component.showOrNotShow).toBe(false);
    expect(component.warningMessage).toBe('');
  });

  it('should revert the value of the path input element to the default location', () => {
    component.defaultLocation = 'path/to/default-location.xml';
    component.folderChange = '';
    component.onRevertClick();
    expect(component.folderName).toBe('path/to/default-location.xml');
  });

  it('should set visible to false and send request to close the window', () => {
    const fixture = TestBed.createComponent(ConfigurationLocationComponent);
    const component = fixture.componentInstance;
    const expectedRequest = 'OnCloseWindow';
    component.closeWindow();
    expect(mockMessageService.sendRequest).toHaveBeenCalledWith(expectedRequest);
    expect(component.visible).toBe(false);
  });
});