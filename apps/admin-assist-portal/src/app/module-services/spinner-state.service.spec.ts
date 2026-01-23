import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SpinnerFacade } from '../+state/spinner/spinner.facade';
import { SpinnerStateService } from './spinner-state.service';

describe('SpinnerStateService', () => {
  beforeEach(() => {
    const spinnerFacadeStub = {
      get showSpinner$() {
        return of(true);
      },
      showSpinner: jest.fn(),
      hideSpinner: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        SpinnerStateService,
        { provide: SpinnerFacade, useFactory: () => spinnerFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SpinnerStateService);
    expect(subject).toBeTruthy();
  });

   it('should provide the showSpinner value from facade', () => {
    const subject = TestBed.inject(SpinnerStateService);
    const emits = [];
    subject.showSpinner$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should call showSpinner operation from SpinnerFacade', () => {
    const spinnerFacade = TestBed.inject(SpinnerFacade);
    jest.spyOn(spinnerFacade, 'showSpinner');

    const subject = TestBed.inject(SpinnerStateService);
    subject.showSpinner();

    expect(spinnerFacade.showSpinner).toHaveBeenCalled();
  });

  it('should call hideSpinner operation from SpinnerFacade', () => {
    const spinnerFacade = TestBed.inject(SpinnerFacade);
    jest.spyOn(spinnerFacade, 'hideSpinner');

    const subject = TestBed.inject(SpinnerStateService);
    subject.hideSpinner();

    expect(spinnerFacade.hideSpinner).toHaveBeenCalled();
  });
});