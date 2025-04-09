import { TestBed } from '@angular/core/testing';
import { PopupControlService } from './popup-control.service';
import { PopupTypes } from '../enums/popup-types.enum';

describe('PopupControlService', () => {
  let service: PopupControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PopupControlService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should update showProjectPopup when switchPopup is called with PopupTypes.Project', () => {
    service.switchPopup(true, PopupTypes.Project);
    service.showProjectPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(false, PopupTypes.Project);
    service.showProjectPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should update showProjectPopup when switchPopup is called with PopupTypes.Info', () => {
    service.switchPopup(true, PopupTypes.Info);
    service.showInfoPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(false, PopupTypes.Info);
    service.showInfoPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should update showProjectPopup when switchPopup is called with PopupTypes.Filters', () => {
    service.switchPopup(true, PopupTypes.Filters);
    service.showFiltersPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(false, PopupTypes.Filters);
    service.showFiltersPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should update showProjectPopup when switchPopup is called with PopupTypes.Product', () => {
    service.switchPopup(true, PopupTypes.Product);
    service.showProductPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(false, PopupTypes.Product);
    service.showProductPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should update quickSearch popup when switchPopup is called with PopupTypes.Product', () => {
    service.switchPopup(true, PopupTypes.QuickSearch);
    service.showProductPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(false, PopupTypes.QuickSearch);
    service.showProductPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should update purchaseList popup when switchPopup is called with PopupTypes.PurchaseList', () => {
    service.switchPopup(true, PopupTypes.PurchaseList);
    service.showPurchaseListPopup.subscribe((value) => {
      expect(value).toBe(true);
    });
    
    service.switchPopup(false, PopupTypes.PurchaseList);
    service.showPurchaseListPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should update industrySwitcher popup when switchPopup is called with PopupTypes.IndustrySwitcher', () => {
    service.switchPopup(true, PopupTypes.IndustrySwitcher);
    service.showIndustrySwitcherPopup.subscribe((value) => {
      expect(value).toBe(true);
    });
    
    service.switchPopup(false, PopupTypes.IndustrySwitcher);
    service.showIndustrySwitcherPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should not update showProjectPopup for other popup types', () => {
    service.switchPopup(true, 'OtherPopupType');
    service.showProjectPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });
});
