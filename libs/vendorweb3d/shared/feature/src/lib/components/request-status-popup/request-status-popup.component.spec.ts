import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestStatusPopupComponent } from './request-status-popup.component';
import { Vendorweb3dFittingIssuesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { DxDataGridModule, DxPopupModule, DxTabsModule } from 'devextreme-angular';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PopupType, ReportFittingIssuesState, ReportFittingIssues } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('RequestStatusPopupComponent', () => {
  let component: RequestStatusPopupComponent;
  let fixture: ComponentFixture<RequestStatusPopupComponent>;
  let fittingIssuesFacade: Vendorweb3dFittingIssuesFacade;
  let popupControlService: PopupControlService;
  let reportIssues$: Subject<ReportFittingIssuesState>;

  beforeEach(async () => {
    reportIssues$ = new Subject<ReportFittingIssuesState>();

    const fittingIssuesFacadeStub = {
      loadReportIssues: jest.fn(),
      reportIssues$: reportIssues$,
    };

    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    const storeStub = {
      select: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      declarations: [RequestStatusPopupComponent],
      imports: [DxPopupModule, DxDataGridModule, DxTabsModule, HttpClientTestingModule],
      providers: [
        { provide: Vendorweb3dFittingIssuesFacade, useValue: fittingIssuesFacadeStub },
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: Store, useValue: storeStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestStatusPopupComponent);
    fittingIssuesFacade = TestBed.inject(Vendorweb3dFittingIssuesFacade);
    popupControlService = TestBed.inject(PopupControlService);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle popup hiding on cancel', () => {
    component.closePopup();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.RequestStatus);
  });

  it('should load report issues on init and update component state', () => {
    const mockItems: ReportFittingIssues[] = [
      {
        description: 'test',
        id: 1,
        issueTypes: [],
        manufacturer: 'ABB',
        status: 'Submitted',
        submissionDate: new Date(),
        userEmail: 'test@example.com',
      },
    ];

    const mockState: ReportFittingIssuesState = {
      loading: false,
      items: mockItems,
    };

    reportIssues$.next(mockState);
    expect(component.reportIssues).toEqual(mockItems);
  });

  it('should set selectedStatus when onTabSelect is triggered', () => {
    const mockEvent = {
      itemData: { text: 'Complete' },
    } as any;

    component.onTabSelect(mockEvent);
    expect(component.selectedStatus).toBe('Complete');
  });
});
