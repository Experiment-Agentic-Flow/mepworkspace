import { ImportScheduleReturnCodes } from '../models/import-schedule-return-codes';
import { BaseReceiveController } from './base-receive-controller';
import { ImportScheduleReceiveController } from './import-schedule-receive-controller';

describe('ImportScheduleReceiveController', () => {
  let controller: ImportScheduleReceiveController;

  beforeEach(() => {
    controller = new ImportScheduleReceiveController();
  });

  it('should call updateLocalStorage with the correct key and Success value for ApplyImportScheduleResult', () => {
    jest.spyOn(BaseReceiveController, 'updateLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.Success);
    expect(BaseReceiveController.updateLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.Success)
    );
  });

  it('should call updateLocalStorage with the correct key and ExcelNotFound value for ApplyImportScheduleResult', () => {
    jest.spyOn(BaseReceiveController, 'updateLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.ExcelNotFound);
    expect(BaseReceiveController.updateLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.ExcelNotFound)
    );
  });

  it('should call updateLocalStorage with the correct key and DataNotFound value for ApplyImportScheduleResult', () => {
    jest.spyOn(BaseReceiveController, 'updateLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.DataNotFound);
    expect(BaseReceiveController.updateLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.DataNotFound)
    );
  });

  it('should call updateLocalStorage with the correct key and DuplicateName value for ApplyImportScheduleResult', () => {
    jest.spyOn(BaseReceiveController, 'updateLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.DuplicateName);
    expect(BaseReceiveController.updateLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.DuplicateName)
    );
  });

  it('should call updateLocalStorage with the correct key and GeneralError value for ApplyImportScheduleResult', () => {
    jest.spyOn(BaseReceiveController, 'updateLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.GeneralError);
    expect(BaseReceiveController.updateLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.GeneralError)
    );
  });
});
