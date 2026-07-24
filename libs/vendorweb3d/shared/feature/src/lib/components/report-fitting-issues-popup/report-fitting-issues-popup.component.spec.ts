import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReportFittingIssuesPopupComponent } from './report-fitting-issues-popup.component';
import { BehaviorSubject } from 'rxjs';
import { Vendorweb3dFittingIssuesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupResponse, PopupType, ReportFittingIssueProductInfo } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';

describe('ReportFittingIssuesPopupComponent', () => {
  let component: ReportFittingIssuesPopupComponent;
  let fixture: ComponentFixture<ReportFittingIssuesPopupComponent>;
  let reportFittingIssueProductInfoSubject: BehaviorSubject<ReportFittingIssueProductInfo>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      setPopupResponse: jest.fn(),
      switchPopup: jest.fn(),
    };

    reportFittingIssueProductInfoSubject = new BehaviorSubject<ReportFittingIssueProductInfo>({
      fileType: 'itm',
      applicationVersion: null,
      fileName: 'test',
      productId: 1,
    });

    const fittingIssuesFacadeStub = {
      reportFittingIssueProductInfo$: reportFittingIssueProductInfoSubject.asObservable(),
    };

    await TestBed.configureTestingModule({
      declarations: [ReportFittingIssuesPopupComponent],
      providers: [
        { provide: Vendorweb3dFittingIssuesFacade, useValue: fittingIssuesFacadeStub },
        { provide: PopupControlService, useValue: popupControlServiceMock },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportFittingIssuesPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle popup hiding on cancel', () => {
    component.close();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.ReportFittingIssues);
    expect(popupControlService.setPopupResponse).toHaveBeenCalledWith(PopupResponse.Cancel);
  });

  it('should set reportFittingIssueProductInfo and fileDetails on ngOnInit', () => {
    const expectedInfo: ReportFittingIssueProductInfo = {
      fileType: 'itm',
      applicationVersion: null,
      fileName: 'test',
      productId: 1,
    };
    expect(component.reportFittingIssueProductInfo).toEqual(expectedInfo);
    expect(component.fileDetails).toBe('ITM');
  });

  it('should update fileDetails when applicationVersion is missing', () => {
    reportFittingIssueProductInfoSubject.next({
      fileType: 'dwg',
      applicationVersion: undefined,
      fileName: 'test2',
      productId: 2,
    });
    fixture.detectChanges();
    expect(component.fileDetails).toBe('DWG');
  });

  it('should set fileDetails with fileType and applicationVersion when both are present', () => {
    reportFittingIssueProductInfoSubject.next({
      fileType: 'rfa',
      applicationVersion: 2025,
      fileName: 'test3',
      productId: 3,
    });
    fixture.detectChanges();
    expect(component.fileDetails).toBe('RFA, 2025');
  });

  it('should unsubscribe on ngOnDestroy', () => {
    const unsubscribeSpy = jest.spyOn((component as any).unsubscribe$, 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
