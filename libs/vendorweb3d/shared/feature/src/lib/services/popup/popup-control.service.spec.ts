import { TestBed } from '@angular/core/testing';
import { PopupControlService } from './popup-control.service';
import { PopupResponse, PopupType, PRODUCT_DETAILS_MOCK, ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

describe('PopupControlService', () => {
  let service: PopupControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PopupControlService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have initial values as false for all popups', () => {
    service.showProductPopup.subscribe((value) => {
      expect(value).toBe(false);
    });

    service.showDownloadsPopup.subscribe((value) => {
      expect(value).toBe(false);
    });
  });

  it('should switch the correct popup based on popupType', () => {
    service.switchPopup(true, PopupType.Product);
    service.showProductPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(false, PopupType.Product);
    service.showProductPopup.subscribe((value) => {
      expect(value).toBe(false);
    });

    service.switchPopup(true, PopupType.Downloads);
    service.showDownloadsPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(true, PopupType.SignIn);
    service.showSignInPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(true, PopupType.RouteFolder);
    service.showRouteFolderPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(true, PopupType.Disclaimer);
    service.showDisclaimerPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(true, PopupType.Guest);
    service.showGuestPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(true, PopupType.Replace);
    service.showFileReplacePopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(true, PopupType.ConfirmDownload);
    service.showConfirmDownloadPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(true, PopupType.ReportFittingIssues);
    service.showReportFittingIssuesPopup.subscribe((value) => {
      expect(value).toBe(true);
    });

    service.switchPopup(true, PopupType.RequestStatus);
    service.showRequestStatusPopup.subscribe((value) => {
      expect(value).toBe(true);
    });
  });

  it('should have initial data value as null', () => {
    service.data.subscribe((value) => {
      expect(value).toBeNull();
    });
  });

  it('should set data value', () => {
    const product: ProductDetails = PRODUCT_DETAILS_MOCK;
    service.setData(product);
    service.data.subscribe((value) => {
      expect(value).toEqual(product);
    });
  });

  it('should set response value', () => {
    const response = PopupResponse.Replace;
    service.setPopupResponse(response);
    service.popupResponse.subscribe((value) => {
      expect(value).toEqual(response);
    });
  });

  it('should set replaceFilesPopupDescription value', () => {
    const popupDescription = { fileName: test, filesCount: 2 };
    service.setReplaceFilesPopupDescription('test', 2);
    service.replaceFilesPopupDescription.subscribe((value) => {
      expect(value).toEqual(popupDescription);
    });
  });

  it('should set confirmDownloadPopupDescription value', () => {
    const popupDescription = { fileType: 'rfa', filesCount: 2, selectedFilesCount: 3 };
    service.setConfirmDownloadPopupDescription('rfa', 2, 3);
    service.confirmDownloadPopupDescription.subscribe((value) => {
      expect(value).toEqual(popupDescription);
    });
  });

  it('should reset response value', () => {
    service.resetPopupResponse();
    service.replaceFilesPopupDescription.subscribe((value) => {
      expect(value).toEqual(null);
    });
  });

  it('should set data value when setHideRoutePopup is called', () => {
    const value = true;

    service.setHideRoutePopup(value);

    service.data.subscribe((value) => {
      expect(value).toEqual(value);
    });
  });
});
