import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadInProgressPopupComponent } from './download-inprogress-popup.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import {  PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('DownloadInProgressPopupComponent', () => {
  let component: DownloadInProgressPopupComponent;
  let fixture: ComponentFixture<DownloadInProgressPopupComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      setPopupResponse: jest.fn(),
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [DownloadInProgressPopupComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadInProgressPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle popup hiding on cancel', () => {
    component.close();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.DownloadInProgress);
    expect(popupControlService.setPopupResponse).toHaveBeenCalledWith(PopupResponse.Cancel);
  });
});
