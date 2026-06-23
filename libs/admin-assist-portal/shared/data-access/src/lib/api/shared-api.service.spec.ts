import { of } from 'rxjs';
import { SharedFacade } from '../+state/shared.facade';
import { SharedApiService } from './shared-api.service';
import { TestBed } from '@angular/core/testing';

describe('SharedApiService', () => {
  beforeEach(() => {
    const facadeStub = {
      get showModal$() {
        return of(true);
      },
      showModal: jest.fn(),
      hideModal: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        SharedApiService,
        { provide: SharedFacade, useFactory: () => facadeStub }
      ],
    });
  });

  it('api service should be created', () => {
    const subject = TestBed.inject(SharedApiService);
    expect(subject).toBeTruthy();
  });

  it('should provide the modal value from facade', () => {
    const subject = TestBed.inject(SharedApiService);
    const emits = [] as any;
    subject.showModal$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should call showModal operation from SharedFacade', () => {
    const sharedFacade = TestBed.inject(SharedFacade);
    jest.spyOn(sharedFacade, 'showModal');

    const subject = TestBed.inject(SharedApiService);
    subject.showModal();
    expect(sharedFacade.showModal).toHaveBeenCalled();
  });

  it('should call hideModal operation from SharedFacade', () => {
    const sharedFacade = TestBed.inject(SharedFacade);
    jest.spyOn(sharedFacade, 'hideModal');

    const subject = TestBed.inject(SharedApiService);
    subject.hideModal();
    expect(sharedFacade.hideModal).toHaveBeenCalled();
  });
});