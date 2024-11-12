import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SupportComponent } from './support.component';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';

describe('SupportComponent', () => {
  let component: SupportComponent;
  let fixture: ComponentFixture<SupportComponent>;
  let popupControlService: jest.Mocked<PopupControlService>;
  let router: Router;

  beforeEach(async () => {
    const routerSpy = { navigateByUrl: jest.fn() };
    const popupControlServiceMock = {
      showProductPopup: of(true),
      showDownloadsPopup: of(true),
      showSignInPopup: of(true),
      showGuestPopup: of(true),
      showFileReplacePopup: of(true),
    } as jest.Mocked<PopupControlService>;

    await TestBed.configureTestingModule({
      declarations: [SupportComponent],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: Router, useValue: routerSpy },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SupportComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    popupControlService = TestBed.inject(PopupControlService) as jest.Mocked<PopupControlService>;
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

  it('should initialize observables on ngOnInit', () => {
    component.ngOnInit();

    component.isProductPopupVisible$.subscribe((value) => {
      expect(value).toBe(true);
    });

    component.isDownloadsPopupVisible$.subscribe((value) => {
      expect(value).toBe(true);
    });

    component.isSignInPopupVisible$.subscribe((value) => {
      expect(value).toBe(true);
    });

    component.isGuestPopupVisible$.subscribe((value) => {
      expect(value).toBe(true);
    });

    component.isFileReplacePopupVisible$.subscribe((value) => {
      expect(value).toBe(true);
    });
  });
});
