import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReportFittingIssuesPopupComponent } from './report-fitting-issues-popup.component';
import { BehaviorSubject } from 'rxjs';
import { Vendorweb3dFittingIssuesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupResponse, PopupType, ReportFittingIssueProductInfo } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';

describe('ReportFittingIssuesPopupComponent', () => {
  let component: ReportFittingIssuesPopupComponent;
  let fixture: ComponentFixture<ReportFittingIssuesPopupComponent>;
  let fittingIssuesFacade: Vendorweb3dFittingIssuesFacade;
  let reportFittingIssueProductInfoSubject: BehaviorSubject<ReportFittingIssueProductInfo>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      setPopupResponse: jest.fn(),
      switchPopup: jest.fn(),
    };
    reportFittingIssueProductInfoSubject = new BehaviorSubject<ReportFittingIssueProductInfo>(null);
    const fittingIssuesFacadeStub = {
      reportFittingIssueProductInfo$: reportFittingIssueProductInfoSubject.asObservable(),
    };
    await TestBed.configureTestingModule({
      declarations: [ReportFittingIssuesPopupComponent],
      providers: [
        { provide: Vendorweb3dFittingIssuesFacade, useFactory: () => fittingIssuesFacadeStub },
        { provide: PopupControlService, useValue: popupControlServiceMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportFittingIssuesPopupComponent);
    component = fixture.componentInstance;
    fittingIssuesFacade = TestBed.inject(Vendorweb3dFittingIssuesFacade);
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
});
