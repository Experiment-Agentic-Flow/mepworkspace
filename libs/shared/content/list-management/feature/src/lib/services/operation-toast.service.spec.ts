import { TestBed } from '@angular/core/testing';
import { OperationToastService } from './operation-toast.service';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('OperationToastService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        OperationToastService,
        { provide: TranslocoService, useValue: MockService(TranslocoService) },
        { provide: MepToastService, useValue: MockService(MepToastService) },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(OperationToastService);
    expect(subject).toBeTruthy();
  });

  it('should show a success toast when operation succeeds', () => {
    const operations = {
      testOperation: {
        stream$: of({}),
        translationKey: 'success',
        action: jest.fn(),
      },
    };

    const translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation(() => 'success');

    const toastService = TestBed.inject(MepToastService);
    jest.spyOn(toastService, 'success');

    const subject = TestBed.inject(OperationToastService);
    TestBed.runInInjectionContext(() => subject.toastOnOperationSuccess(operations));

    expect(toastService.success).toHaveBeenCalledWith('success');
  });

  it('should show an error toast when operation fails', () => {
    const operations = {
      testOperation: {
        stream$: of({}),
        translationKey: 'failure',
      },
    };

    const translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation(() => 'failure');

    const toastService = TestBed.inject(MepToastService);
    jest.spyOn(toastService, 'error');

    const subject = TestBed.inject(OperationToastService);
    TestBed.runInInjectionContext(() => subject.toastOnOperationFailure(operations));

    expect(toastService.error).toHaveBeenCalledWith('failure');
  });

  it('should execute the callback the operation action when defined', () => {
    const operations = {
      testOperation: {
        stream$: of({}),
        translationKey: 'success',
        action: jest.fn(),
      },
    };

    const subject = TestBed.inject(OperationToastService);
    TestBed.runInInjectionContext(() => subject.toastOnOperationSuccess(operations));

    expect(operations.testOperation.action).toHaveBeenCalled();
  });
});
