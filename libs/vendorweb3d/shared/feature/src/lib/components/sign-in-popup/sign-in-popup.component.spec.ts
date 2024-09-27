import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignInPopupComponent } from './sign-in-popup.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { BehaviorSubject } from 'rxjs';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';

describe('SignInPopupComponent', () => {
  let component: SignInPopupComponent;
  let fixture: ComponentFixture<SignInPopupComponent>;
  let popupControlService: PopupControlService;
  let showPopupSubject: BehaviorSubject<boolean>;

  beforeEach(async () => {
    showPopupSubject = new BehaviorSubject<boolean>(false);

    const popupControlServiceMock = {
      showSignInPopup: showPopupSubject.asObservable(),
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [SignInPopupComponent],
      imports: [DxPopupModule, DxButtonModule], 
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SignInPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize popup on init', () => {
    component.ngOnInit();
    expect(component.showPopup$).toEqual(showPopupSubject.asObservable());
  });

  it('should update showPopup when showPopupSubject emits', () => {
    showPopupSubject.next(true);
    component.showPopup$.subscribe((showPopup) => {
      expect(showPopup).toBe(true);
    });
  });

  it('should close the popup when closePopup is called', () => {
    component.closePopup();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.SignIn);
  });
});
