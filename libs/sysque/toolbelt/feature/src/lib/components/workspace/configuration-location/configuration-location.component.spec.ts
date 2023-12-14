import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfigurationLocationComponent } from './configuration-location.component';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { provideMockStore } from '@ngrx/store/testing';
import { ConfigurationLocationFacade } from '../../../+state/configuration-location/configuration-location-facade';
import { ConfigurationLocationReturnCodes } from '../../../models/configuration-location-return-codes';
import { of } from 'rxjs';
const mockMessageService = {
  sendRequest: jest.fn()
};

describe('ConfigurationLocationComponent', () => {
  let component: ConfigurationLocationComponent;
  let fixture: ComponentFixture<ConfigurationLocationComponent>;
  let configurationFacade: ConfigurationLocationFacade;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfigurationLocationComponent, SysqueAlertComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule, SysQueSharedUiModule],
      providers: [{ provide: DotNetRequestMessageService, useValue: mockMessageService },
        ConfigurationLocationFacade,
      provideMockStore({})]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigurationLocationComponent);
    component = fixture.componentInstance;
    component.data = new ConfigurationLocationInfo();
    configurationFacade = TestBed.inject(ConfigurationLocationFacade);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should show the alert message when showAlert is called', () => {
    const windowResize = jest.spyOn(configurationFacade, 'windowResize');
    const message = "<b>Failure</b>&nbsp Specified path doesn't contain configuration files. Please select another path.";
    component.showAlert(message, AlertType.WarningNextLine);
    expect(windowResize).toHaveBeenCalledWith(350);
    expect(component.warningMessage).toBe(message);
  });

  it('should hide the alert message when hideAlert is called', () => {
    const windowResize = jest.spyOn(configurationFacade, 'windowResize');
    component.onDismissClick();
    expect(windowResize).toHaveBeenCalledWith(282);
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

  it('should call changeFolderPath, update folderName and call closeWindow on onApplyClick', () => {
    const changeFolderPathSpy = jest.spyOn(configurationFacade, 'changeFolderPath');
    const closeWindowSpy = jest.spyOn(component, 'closeWindow');

    component.onApplyClick();

    expect(changeFolderPathSpy).toHaveBeenCalled();
    expect(closeWindowSpy).toHaveBeenCalled();
  });

  it('should not found the XML file', () => {
    const response = of({
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.XmlFileNotFound
    });
    jest.spyOn(configurationFacade, 'folderSelection').mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("<b>Failure</b>&nbsp Specified path doesn't contain configuration files. Please select another path.", AlertType.WarningNextLine);
  });

  it('should not found the directory', () => {
    const response = of({
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.DirectoryNotFound
    });
    jest.spyOn(configurationFacade, 'folderSelection').mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("<b>Failure</b>&nbsp Directory does not exist.", AlertType.Warning);
  });

  it('should not have the permission in the directory', () => {
    const response = of({
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.DirrectoryNoPermission
    });
    jest.spyOn(configurationFacade, 'folderSelection').mockReturnValue(response);
    const alertSpy = jest.spyOn(component, 'showAlert');
    component.onFileSelected();
    expect(alertSpy).toHaveBeenCalledWith("<b>Failure</b>&nbsp Directory requires administrative privileges", AlertType.Warning);
  });

  it('should set the new folder path', () => {
    const response = of({
      folderPath: 'test',
      statusCode: ConfigurationLocationReturnCodes.Success
    });
    jest.spyOn(configurationFacade, 'folderSelection').mockReturnValue(response);
    const setFolderPath = jest.spyOn(configurationFacade, 'setFolderPath')
    component.onFileSelected();
    expect(setFolderPath).toHaveBeenCalled();
    expect(component.isDisabledPath).toBe(false);
    expect(component.isDisabledButton).toBe(false);
  });
});