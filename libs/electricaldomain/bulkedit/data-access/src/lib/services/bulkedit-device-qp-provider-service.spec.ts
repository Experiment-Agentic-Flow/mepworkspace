import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { BulkEditDeviceQpProviderService } from './bulkedit-device-qp-provider-service';

describe('BulkEditDeviceQpProviderService', () => {
  let service: BulkEditDeviceQpProviderService;
  let queryParamsSubject: Subject<Record<string, string>>;

  beforeEach(() => {
    jest.resetAllMocks();

    queryParamsSubject = new Subject();

    TestBed.configureTestingModule({
      providers: [
        BulkEditDeviceQpProviderService,
        {
          provide: ActivatedRoute,
          useValue: { queryParams: queryParamsSubject.asObservable() },
        },
      ],
    });

    service = TestBed.inject(BulkEditDeviceQpProviderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('default signal values', () => {
    it('should default showOcpd to true before any params are emitted', () => {
      expect(service.showOcpd()).toBe(true);
    });

    it('should default showRcd to true before any params are emitted', () => {
      expect(service.showRcd()).toBe(true);
    });

    it('should default showAfdd to true before any params are emitted', () => {
      expect(service.showAfdd()).toBe(true);
    });
  });

  describe('showOcpd signal', () => {
    it('should set showOcpd to false when showOcpd query param is "false"', () => {
      queryParamsSubject.next({ showOcpd: 'false' });

      expect(service.showOcpd()).toBe(false);
    });

    it('should keep showOcpd true when showOcpd query param is absent', () => {
      queryParamsSubject.next({});

      expect(service.showOcpd()).toBe(true);
    });

    it('should keep showOcpd true when showOcpd query param is "true"', () => {
      queryParamsSubject.next({ showOcpd: 'true' });

      expect(service.showOcpd()).toBe(true);
    });

    it('should revert showOcpd to true when param changes from "false" to absent', () => {
      queryParamsSubject.next({ showOcpd: 'false' });
      queryParamsSubject.next({});

      expect(service.showOcpd()).toBe(true);
    });
  });

  describe('showRcd signal', () => {
    it('should set showRcd to false when showRcd query param is "false"', () => {
      queryParamsSubject.next({ showRcd: 'false' });

      expect(service.showRcd()).toBe(false);
    });

    it('should keep showRcd true when showRcd query param is absent', () => {
      queryParamsSubject.next({});

      expect(service.showRcd()).toBe(true);
    });

    it('should keep showRcd true when showRcd query param is "true"', () => {
      queryParamsSubject.next({ showRcd: 'true' });

      expect(service.showRcd()).toBe(true);
    });

    it('should revert showRcd to true when param changes from "false" to absent', () => {
      queryParamsSubject.next({ showRcd: 'false' });
      queryParamsSubject.next({});

      expect(service.showRcd()).toBe(true);
    });
  });

  describe('showAfdd signal', () => {
    it('should set showAfdd to false when showAfdd query param is "false"', () => {
      queryParamsSubject.next({ showAfdd: 'false' });

      expect(service.showAfdd()).toBe(false);
    });

    it('should keep showAfdd true when showAfdd query param is absent', () => {
      queryParamsSubject.next({});

      expect(service.showAfdd()).toBe(true);
    });

    it('should keep showAfdd true when showAfdd query param is "true"', () => {
      queryParamsSubject.next({ showAfdd: 'true' });

      expect(service.showAfdd()).toBe(true);
    });

    it('should revert showAfdd to true when param changes from "false" to absent', () => {
      queryParamsSubject.next({ showAfdd: 'false' });
      queryParamsSubject.next({});

      expect(service.showAfdd()).toBe(true);
    });
  });

  describe('multiple params', () => {
    it('should set all signals to false when all params are "false"', () => {
      queryParamsSubject.next({ showOcpd: 'false', showRcd: 'false', showAfdd: 'false' });

      expect(service.showOcpd()).toBe(false);
      expect(service.showRcd()).toBe(false);
      expect(service.showAfdd()).toBe(false);
    });

    it('should independently control each signal when params differ', () => {
      queryParamsSubject.next({ showOcpd: 'false', showRcd: 'true', showAfdd: 'false' });

      expect(service.showOcpd()).toBe(false);
      expect(service.showRcd()).toBe(true);
      expect(service.showAfdd()).toBe(false);
    });
  });
});
