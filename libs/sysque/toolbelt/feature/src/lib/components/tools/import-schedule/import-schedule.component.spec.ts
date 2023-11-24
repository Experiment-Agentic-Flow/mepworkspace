import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportScheduleComponent } from './import-schedule.component';
import { ImportScheduleInfo } from '../../../models/import-schedule-model';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { DxFileUploaderModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { ImportScheduleReturnCodes } from '../../../models/import-schedule-return-codes';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ImportScheduleState } from '../../../+state/import-schedule/import-schedule-reducer';

const mockMessageService = {
  sendRequest: jest.fn()
};

const initialState = {
  fileName: 'test.xlsx',
};

describe('ImportScheduleComponent', () => {
  let component: ImportScheduleComponent;
  let fixture: ComponentFixture<ImportScheduleComponent>;
  let store: Store<ImportScheduleState>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportScheduleComponent],
      imports: [SysQueSharedUiModule, DxFileUploaderModule, FormsModule, DxButtonModule],
      providers: [
        { provide: DotNetRequestMessageService, useValue: mockMessageService },
        provideMockStore({
          initialState,
        })],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ImportScheduleComponent);
    component = fixture.componentInstance;
    component.data = new ImportScheduleInfo();
    fixture.detectChanges();
  });

  afterEach(() => {
    if (fixture) {
      fixture.destroy();
    }
    mockMessageService.sendRequest.mockReset();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should disable the import button if the selected file has an invalid extension', () => {
    mockMessageService.sendRequest.mockImplementationOnce(() => 'test.ext');
    component.onBrowseClick();
    expect(component.validFileName).toBe('');
    expect(component.isImportButtonDisabled).toBe(true);
  });

  it('should disable the import button if the schedule name is invalid', () => {
    mockMessageService.sendRequest.mockImplementationOnce(() => 'test.txt');
    component.onBrowseClick();
    component.scheduleName = '0Test Schedule';
    expect(component.validFileName).toBe('');
    expect(component.isImportButtonDisabled).toBe(true);
  });

  it('should enable the import button if the selected file has a valid extension and valid schedule name', () => {    
    component.scheduleName = 'Test Schedule';
    mockMessageService.sendRequest.mockImplementationOnce(() => 'test.xlsx');
    component.onBrowseClick();
    expect(component.validFileName).toBe('test.xlsx');
    expect(component.isImportButtonDisabled).toBe(false);
  });

  it('should show the alert message when showAlert is called', () => {
    component.showAlert('Alert Please select a valid Excel file', AlertType.Warning);
    expect(component.warningMessage).toBe('Alert Please select a valid Excel file');
    expect(component.height).toBe(component.alertHeight);
  });

  it('should hide the alert message when hideAlert is called', () => {
    component.hideAlert();
    expect(component.warningMessage).toBe('');
    expect(component.height).toBe(component.nonAlertHeight);
  });

  it('should emit the close event and set the visible property to false', () => {
    jest.spyOn(component.close, 'emit');
    component.visible = true;
    component.closeWindow();
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should call the validateImportButton method', () => {
    jest.spyOn(component, 'validateImportButton');
    component.onUserInputChanged();
    expect(component.validateImportButton).toHaveBeenCalled();
  });

  it('should show the alert Success message when OnImportClick returns Success', () => {
    mockMessageService.sendRequest.mockImplementationOnce(() => ImportScheduleReturnCodes.Success);
    jest.spyOn(component, 'showAlert');
    component.scheduleName = 'Test Schedule';
    component.importSchedule();
    expect(component.showAlert).toHaveBeenCalledWith('<b>Success</b>&nbsp <b>"' + component.scheduleName + '"</b> was imported successfully', AlertType.Success);
  });

  it('should show the alert Error message when OnImportClick returns ExcelNotFound', () => {
    mockMessageService.sendRequest.mockImplementationOnce(() => ImportScheduleReturnCodes.ExcelNotFound);
    jest.spyOn(component, 'showAlert');
    component.importSchedule();
    expect(component.showAlert).toHaveBeenCalledWith('<b>Failure</b>&nbsp Microsoft Excel application not found', AlertType.Error);
  });

  it('should show the alert Warning message when OnImportClick returns DataNotFound', () => {
    mockMessageService.sendRequest.mockImplementationOnce(() => ImportScheduleReturnCodes.DataNotFound);
    jest.spyOn(component, 'showAlert');
    component.importSchedule();
    expect(component.showAlert).toHaveBeenCalledWith('<b>Alert</b>&nbsp File does not contain importable data', AlertType.Warning);
  });

  it('should show the alert Warning message when OnImportClick returns DuplicateName', () => {
    mockMessageService.sendRequest.mockImplementationOnce(() => ImportScheduleReturnCodes.DuplicateName);
    jest.spyOn(component, 'showAlert');
    component.scheduleName = 'Test Schedule';
    component.importSchedule();
    expect(component.showAlert).toHaveBeenCalledWith('<b>Alert</b>&nbsp <b>"' + component.scheduleName + '"</b> is already in use, please input a unique unused name', AlertType.Warning);
  });

  it('should show the alert Warning message when OnImportClick returns GeneralError', () => {
    mockMessageService.sendRequest.mockImplementationOnce(() => ImportScheduleReturnCodes.GeneralError);
    jest.spyOn(component, 'showAlert');
    component.importSchedule();
    expect(component.showAlert).toHaveBeenCalledWith('<b>Alert</b>&nbsp Something went wrong, please try again', AlertType.Warning);
  });
});