import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SupportComponent } from './support.component';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { BehaviorSubject } from 'rxjs';

describe('SupportComponent', () => {
  let component: SupportComponent;
  let fixture: ComponentFixture<SupportComponent>;
  let router: Router;
  let popupControlServiceStub: Partial<PopupControlService>;

  beforeEach(async () => {
    popupControlServiceStub = {
      showProductPopup: new BehaviorSubject(true),
      showDownloadsPopup: new BehaviorSubject(true),
      showSignInPopup: new BehaviorSubject(true),
      showGuestPopup: new BehaviorSubject(true),
      showRouteFolderPopup: new BehaviorSubject({ screenType: '', visible: false }),
    };

    const routerSpy = { navigateByUrl: jest.fn() };

    await TestBed.configureTestingModule({
      declarations: [SupportComponent],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceStub },
        { provide: Router, useValue: routerSpy },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SupportComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to search page on startSearchProcess', () => {
    const searchKey = 'test';
    component.startSearchProcess(searchKey);
    expect(router.navigateByUrl).toHaveBeenCalledWith(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
  });

  it('should not navigate if searchKey is empty', () => {
    component.startSearchProcess('');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should initialize popup visibility observables', () => {
    component.ngOnInit();
    expect(component.isProductPopupVisible$).toBe(popupControlServiceStub.showProductPopup);
    expect(component.isDownloadsPopupVisible$).toBe(popupControlServiceStub.showDownloadsPopup);
    expect(component.isSignInPopupVisible$).toBe(popupControlServiceStub.showSignInPopup);
    expect(component.isGuestPopupVisible$).toBe(popupControlServiceStub.showGuestPopup);
  });
});
