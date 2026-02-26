import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmDownloadPopupComponent } from './confirm-download-popup.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { BehaviorSubject } from 'rxjs';
import { ConfirmDownloadPopupDescription, PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';

describe('ConfirmDownloadPopupComponent', () => {
  let component: ConfirmDownloadPopupComponent;
  let fixture: ComponentFixture<ConfirmDownloadPopupComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      setPopupResponse: jest.fn(),
      switchPopup: jest.fn(),
      confirmDownloadPopupDescription: new BehaviorSubject<ConfirmDownloadPopupDescription>(null),
    };

    await TestBed.configureTestingModule({
      declarations: [ConfirmDownloadPopupComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDownloadPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle popup hiding on cancel', () => {
    component.close();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.ConfirmDownload);
    expect(popupControlService.setPopupResponse).toHaveBeenCalledWith(PopupResponse.Cancel);
  });

  it('should handle popup hiding on replace', () => {
    component.download();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.ConfirmDownload);
    expect(popupControlService.setPopupResponse).toHaveBeenCalledWith(PopupResponse.Download);
  });

  it('should subscribe to confirmDownloadPopupDescription on init and update description', () => {
    const description: ConfirmDownloadPopupDescription = { fileType: 'RFA', filesCount: 2, selectedFilesCount: 3 };
    popupControlService.confirmDownloadPopupDescription.next(description);
    fixture.detectChanges();
    expect(component.description).toBe('Only 2 out of 3 selected files have RFA format files.');
  });
});
