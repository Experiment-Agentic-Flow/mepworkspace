import { of } from 'rxjs';
import { SharedFacade } from '../+state/shared.facade';
import { SharedApiService } from './shared-api.service';
import { TestBed } from '@angular/core/testing';
import { InfoModal } from '../models/info-modal.model';

describe('SharedApiService', () => {
  let infoModal = {
    id: 'test-id',
    primaryBtnText: 'Test Primary',
    secondaryBtnText: 'Test Secondary',
    title: 'Test Title',
    subtitle: 'Test Subtitle',
    width: '500',
    useEvents: true
  } as InfoModal;

  beforeEach(() => {
    const facadeStub = {
      get infoModal$() {
        return of(infoModal);
      },
      get onSubmit$() {
        return of();
      },
      get onCancel$() {
        return of();
      },
      showModal: jest.fn(),
      resetModal: jest.fn(),
      onSubmit: jest.fn(),
      onCancel: jest.fn()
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
    subject.infoModal$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(infoModal);
  });

  it('should provide the onSubmit value from facade', () => {
    const subject = TestBed.inject(SharedApiService);
    const emits = [] as any;
    subject.onSubmit$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(undefined);
  });

  it('should provide the onCancel value from facade', () => {
    const subject = TestBed.inject(SharedApiService);
    const emits = [] as any;
    subject.onCancel$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(undefined);
  });

  it('should call showModal operation from SharedFacade', () => {
    const sharedFacade = TestBed.inject(SharedFacade);
    jest.spyOn(sharedFacade, 'showModal');

    const subject = TestBed.inject(SharedApiService);
    subject.showModal(infoModal);
    expect(sharedFacade.showModal).toHaveBeenCalledWith(infoModal);
  });

  it('should call resetModal operation from SharedFacade', () => {
    const sharedFacade = TestBed.inject(SharedFacade);
    jest.spyOn(sharedFacade, 'resetModal');

    const subject = TestBed.inject(SharedApiService);
    subject.resetModal();
    expect(sharedFacade.resetModal).toHaveBeenCalled();
  });

  it('should call onSubmit operation from SharedFacade', () => {
    const sharedFacade = TestBed.inject(SharedFacade);
    jest.spyOn(sharedFacade, 'onSubmit');

    const subject = TestBed.inject(SharedApiService);
    subject.onSubmit();
    expect(sharedFacade.onSubmit).toHaveBeenCalled();
  });

  it('should call onCancel operation from SharedFacade', () => {
    const sharedFacade = TestBed.inject(SharedFacade);
    jest.spyOn(sharedFacade, 'onCancel');

    const subject = TestBed.inject(SharedApiService);
    subject.onCancel();
    expect(sharedFacade.onCancel).toHaveBeenCalled();
  });
});