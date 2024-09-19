import { TestBed } from '@angular/core/testing';
import { PopupControlService } from './popup-control.service';
import { PRODUCT_CORE, ProductCore } from '@hcworkspace/vendorweb3d/shared/model';

describe('PopupControlService', () => {
  let service: PopupControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PopupControlService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have initial showPopup value as false', () => {
    service.showPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should switch showPopup value', () => {
    service.switchPopup(true);
    service.showPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(false);
    service.showPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should have initial data value as null', () => {
    service.data.subscribe((value) => {
      expect(value).toBeNull();
    });
  });

  it('should set data value', () => {
    const product: ProductCore = PRODUCT_CORE;
    service.setData(product);
    service.data.subscribe((value) => {
      expect(value).toEqual(product);
    });
  });
});
