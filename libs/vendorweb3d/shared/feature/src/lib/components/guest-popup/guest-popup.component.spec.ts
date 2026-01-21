import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuestPopupComponent } from './guest-popup.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { of } from 'rxjs';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('GuestPopupComponent', () => {
  let component: GuestPopupComponent;
  let fixture: ComponentFixture<GuestPopupComponent>;
  let popupControlService: jest.Mocked<PopupControlService>;

  beforeEach(async () => {
    const popupControlServiceStub = {
      switchPopup: jest.fn(),
      showGuestPopup: of(true),
    };

    await TestBed.configureTestingModule({
      declarations: [GuestPopupComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceStub },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(GuestPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService) as jest.Mocked<PopupControlService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchPopup with false and PopupType.Guest when handlePopupHiding is called', () => {
    component.handlePopupHiding();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Guest);
  });
});
