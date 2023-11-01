import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportScheduleComponent } from './import-schedule.component';
import { ImportScheduleInfo } from '../../../models/import-schedule-model';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { DxFileUploaderModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';

describe('ImportScheduleComponent', () => {
  let component: ImportScheduleComponent;
  let fixture: ComponentFixture<ImportScheduleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportScheduleComponent],
      imports: [SysQueSharedUiModule, DxFileUploaderModule, FormsModule, DxButtonModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ImportScheduleComponent);
    component = fixture.componentInstance;
    component.data = new ImportScheduleInfo();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should disable the import button if the selected file has an invalid extension', () => {
    const file = new File([''], 'test.txt');
    component.onFileSelected({ value: [file] });
    expect(component.selectedFileName).toBe('');
    expect(component.isImportButtonDisabled).toBe(true);
  });

  it('should disable the import button if the schedule name is invalid', () => {
    const file = new File([''], 'test.txt');
    component.onFileSelected({ value: [file] });
    component.scheduleName = '0Test Schedule';
    expect(component.selectedFileName).toBe('');
    expect(component.isImportButtonDisabled).toBe(true);
  });

  it('should enable the import button if the selected file has a valid extension and valid schedule name', () => {
    const file = new File([''], 'test.xlsx');
    component.scheduleName = 'Test Schedule';
    component.onFileSelected({ value: [file] });
    expect(component.selectedFileName).toBe('test.xlsx');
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

  it('should log a message to the console when importSchedule is called', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    component.importSchedule();
    expect(consoleSpy).toHaveBeenCalledWith('importSchedule');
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
});