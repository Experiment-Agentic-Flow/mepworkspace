import { TestBed } from '@angular/core/testing';
import { HotToastService } from '@ngneat/hot-toast';
import { MockHotToastService } from '../../../src/testing/mocks/mock-hot-toast-service';

import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: HotToastService, useClass: MockHotToastService }],
    });
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call success if success is called', () => {
    const spy = jest.spyOn(service.hotToastService, 'success');
    service.success('test');

    expect(spy).toHaveBeenCalledWith('test', {
      className: 'alert alert-success fade show',
      iconTheme: {
        primary: '#4A821F',
        secondary: '#FFFAEE',
      },
      style: {
        color: '#4A821F',
      },
      duration: 7000,
    });
  });

  it('should call warning if error is called', () => {
    const spy = jest.spyOn(service.hotToastService, 'warning');
    service.error('test');

    expect(spy).toHaveBeenCalledWith('test', {
      className: 'alert alert-danger fade show',
      iconTheme: {
        primary: '#C81922',
        secondary: '#FFFAEE',
      },
      style: {
        color: '#C81922',
      },
      autoClose: false,
    });
  });
});
