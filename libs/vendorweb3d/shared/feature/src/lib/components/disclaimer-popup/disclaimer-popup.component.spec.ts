import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DisclaimerPopupComponent } from './disclaimer-popup.component';
import { DisclaimerPopupTitleComponent } from './disclaimer-popup-title/disclaimer-popup-title.component';
import { DisclaimerPopupContentComponent } from './disclaimer-popup-content/disclaimer-popup-content.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { BehaviorSubject } from 'rxjs';
import { PopupType, ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import { DxPopupModule } from 'devextreme-angular';
import { BasePopupComponent } from '../base-popup/base-popup.component';

describe('DisclaimerPopupComponent', () => {
  let component: DisclaimerPopupComponent;
  let fixture: ComponentFixture<DisclaimerPopupComponent>;
  let popupControlService: PopupControlService;
  let showPopupSubject: BehaviorSubject<boolean>;
  let dataSubject: BehaviorSubject<ProductDetails>;

  beforeEach(async () => {
    showPopupSubject = new BehaviorSubject<boolean>(false);
    dataSubject = new BehaviorSubject<ProductDetails>(null);

    const popupControlServiceMock = {
      showDisclaimerPopup: showPopupSubject.asObservable(),
      data: dataSubject.asObservable(),
      switchPopup: jest.fn(),
      setData: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [
        BasePopupComponent,
        DisclaimerPopupComponent,
        DisclaimerPopupTitleComponent,
        DisclaimerPopupContentComponent,
      ],
      imports: [DxPopupModule],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DisclaimerPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update showPopup when showPopupSubject emits', () => {
    showPopupSubject.next(true);
    component.ngOnInit();
    component.showPopup$.subscribe((value) => {
      expect(value).toBe(true);
    });
  });

  it('should handle popup hiding', () => {
    component.handlePopupHiding();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Disclaimer);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
  });
});
