/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportScheduleComponent } from './import-schedule.component';
import { ImportScheduleInfo } from '../../../models/import-schedule-model';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { DxFileUploaderModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ImportScheduleReturnCodes } from '../../../models/import-schedule-return-codes';
import { of } from 'rxjs';
import { IMPORT_SCHEDULE_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/import-schedule-facade';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ImportScheduleReceiveController } from '../../../receive-controllers/import-schedule-receive-controller';
import { LocalStorageService } from '../../../../../../utils/src/lib/local-storage/local-storage.service';

describe('ImportScheduleComponent', () => {
  let component: ImportScheduleComponent;
  let fixture: ComponentFixture<ImportScheduleComponent>;
  const mockImportScheduleFacade = {
    importSchedule: jest.fn(),
    windowResize: jest.fn(),
    browseImportSchedule: jest.fn(),
    showWindow: jest.fn(),
  };

  let localStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportScheduleComponent],
      imports: [SysQueSharedUiModule, DxFileUploaderModule, FormsModule, DxButtonModule],
      providers: [
        { provide: IMPORT_SCHEDULE_FACADE_TOKEN, useValue: mockImportScheduleFacade },
        {
          provide: ReceiveMessageHandler,
          useValue: {
            registerController: jest.fn(() => new ImportScheduleReceiveController(localStorageService))
          }
        }
      ]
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

  it('should call showWindow method of toolbeltFacade on initialization', () => {
    const spy = jest.spyOn(mockImportScheduleFacade, 'showWindow');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should add an event listener for storage events on initialization', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    component.ngOnInit();
    expect(addEventListenerSpy).toHaveBeenCalled();
  });

  it('should disable the import button if the selected file has an invalid extension', () => {
    const spy = jest.spyOn(mockImportScheduleFacade, 'browseImportSchedule').mockReturnValue(of('test.ext'));
    component.onBrowseClick();
    expect(spy).toHaveBeenCalled();
    expect(component.validFileName).toBe('');
    expect(component.isImportButtonDisabled).toBe(true);
  });

  it('should disable the import button if the schedule name is invalid', () => {
    const spy = jest.spyOn(mockImportScheduleFacade, 'browseImportSchedule').mockReturnValue(of('test.txt'));
    component.scheduleName = '0Test Schedule';
    component.onBrowseClick();
    expect(spy).toHaveBeenCalled();
    expect(component.validFileName).toBe('');
    expect(component.isImportButtonDisabled).toBe(true);
  });

  it('should enable the import button if the selected file has a valid extension and valid schedule name', () => {
    const spy = jest.spyOn(mockImportScheduleFacade, 'browseImportSchedule').mockReturnValue(of('test.xlsx'));
    component.scheduleName = 'Test Schedule';
    component.onBrowseClick();
    expect(spy).toHaveBeenCalled();
    expect(component.validFileName).toBe('test.xlsx');
    expect(component.isImportButtonDisabled).toBe(false);
  });

  it('should show the alert message when showAlert is called', () => {
    const spy = jest.spyOn(mockImportScheduleFacade, 'windowResize');
    component.showAlert('Alert Please select a valid Excel file', AlertType.Warning);
    expect(component.warningMessage).toBe('Alert Please select a valid Excel file');
    expect(component.height).toBe(component.alertHeight);
    expect(spy).toHaveBeenCalledWith(component.alertHeight);
  });

  it('should hide the alert message when hideAlert is called', () => {
    const spy = jest.spyOn(mockImportScheduleFacade, 'windowResize');
    component.hideAlert();
    expect(component.warningMessage).toBe('');
    expect(component.height).toBe(component.nonAlertHeight);
    expect(spy).toHaveBeenCalledWith(component.nonAlertHeight);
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

  it('should dispatch ImportScheduleClick when called ', () => {
    const spy = jest.spyOn(mockImportScheduleFacade, 'importSchedule');
    component.importSchedule();
    expect(spy).toHaveBeenCalled();
  });

  it('should show the alert Success message for Success ImportScheduleReturnCodes', () => {
    const event = new StorageEvent('storage', {
      key: 'importScheduleResult',
      newValue: JSON.stringify(ImportScheduleReturnCodes.Success),
    });
    component.scheduleName = 'Test Schedule';
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual('<b>"' + component.scheduleName + '"</b> was imported successfully');
  });

  it('should show the alert Error message when OnImportClick returns ExcelNotFound', () => {
    const event = new StorageEvent('storage', {
      key: 'importScheduleResult',
      newValue: JSON.stringify(ImportScheduleReturnCodes.ExcelNotFound),
    });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual('Microsoft Excel application not found');
  });

  it('should show the alert Warning message when OnImportClick returns DataNotFound', () => {
    const event = new StorageEvent('storage', {
      key: 'importScheduleResult',
      newValue: JSON.stringify(ImportScheduleReturnCodes.DataNotFound),
    });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual('File does not contain importable data');
  });

  it('should show the alert Warning message when OnImportClick returns DuplicateName', () => {
    const event = new StorageEvent('storage', {
      key: 'importScheduleResult',
      newValue: JSON.stringify(ImportScheduleReturnCodes.DuplicateName),
    });
    component.scheduleName = 'Test Schedule';
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual(
      '<b>"' + component.scheduleName + '"</b> is already in use, please input a unique unused name'
    );
  });

  it('should show the alert Warning message when OnImportClick returns GeneralError', () => {
    const event = new StorageEvent('storage', {
      key: 'importScheduleResult',
      newValue: JSON.stringify(ImportScheduleReturnCodes.GeneralError),
    });
    component.handleStorageEvent(event);
    expect(component.warningMessage).toEqual('Something went wrong, please try again');
  });
});
