import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { ImportScheduleReturnCodes } from '../models/import-schedule-return-codes';
import { ImportScheduleReceiveController } from './import-schedule-receive-controller';

describe('ImportScheduleReceiveController', () => {
  let controller: ImportScheduleReceiveController;
  let mockLocalStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

  beforeEach(() => {
    controller = new ImportScheduleReceiveController(mockLocalStorageService);
  });

  it('should call updateLocalStorage with the correct key and Success value for ApplyImportScheduleResult', () => {
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.Success);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.Success)
    );
  });

  it('should call updateLocalStorage with the correct key and ExcelNotFound value for ApplyImportScheduleResult', () => {
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.ExcelNotFound);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.ExcelNotFound)
    );
  });

  it('should call updateLocalStorage with the correct key and DataNotFound value for ApplyImportScheduleResult', () => {
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.DataNotFound);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.DataNotFound)
    );
  });

  it('should call updateLocalStorage with the correct key and DuplicateName value for ApplyImportScheduleResult', () => {
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.DuplicateName);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.DuplicateName)
    );
  });

  it('should call updateLocalStorage with the correct key and GeneralError value for ApplyImportScheduleResult', () => {
    jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
    controller.ApplyImportScheduleResult(ImportScheduleReturnCodes.GeneralError);
    expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      'importScheduleResult',
      JSON.stringify(ImportScheduleReturnCodes.GeneralError)
    );
  });
});
