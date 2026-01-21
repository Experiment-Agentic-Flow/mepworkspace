import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DefaultPopupComponent } from './default-popup.component';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { PopupControlService } from '../../../services/popup-control.service';
import { PopupTypes } from '../../../enums/popup-types.enum';
import { DefaultPopupTitleComponent } from './default-popup-title/default-popup-title.component';
import { BehaviorSubject } from 'rxjs';

describe('DefaultPopupComponent', () => {
  let component: DefaultPopupComponent;
  let fixture: ComponentFixture<DefaultPopupComponent>;
  let popupService: PopupControlService;

  const mockPopupControlService = {
    switchPopup: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefaultPopupComponent],
      providers: [{ provide: PopupControlService, useValue: mockPopupControlService },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(DefaultPopupComponent);
    component = fixture.componentInstance;
    popupService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setPopupConfig when extendFooter changes', () => {
    jest.spyOn(component, 'setPopupConfig');
    const changes: SimpleChanges = {
      extendFooter: {
        currentValue: true,
        previousValue: false,
        firstChange: true,
        isFirstChange: () => true,
      },
    };
    component.ngOnChanges(changes);
    expect(component.setPopupConfig).toHaveBeenCalled();
  });

  it('should set expand as true', () => {
    component.onExpandChange(true);
    expect(component.fullScreen).toBeTruthy();
  });

  it('should set expand as false', () => {
    component.onExpandChange(false);
    expect(component.fullScreen).toBeFalsy();
  });

  it('should call closePopup', () => {
    component.type = PopupTypes.Project;
    component.closePopup();
    expect(popupService.switchPopup).toHaveBeenCalledWith(false, PopupTypes.Project);
  });

  it('should set titleHeight correctly', fakeAsync(() => {
    component.titleComponent = {
      titleText: {
        nativeElement: {
          offsetHeight: 100,
        },
      },
    } as DefaultPopupTitleComponent;
    component.setTitleHeight();
    tick();
    expect(component.titleHeight).toBe(100);
  }));

  describe('set popupVisible$', () => {
    it('should call popupVisible$ for project type of popup', () => {
      popupService.showProjectPopup = new BehaviorSubject<boolean>(true);
      popupService.showInfoPopup = new BehaviorSubject<boolean>(false);
      popupService.showFiltersPopup = new BehaviorSubject<boolean>(false);
      popupService.showProductPopup = new BehaviorSubject<boolean>(false);
      popupService.showQuickSearchPopup = new BehaviorSubject<boolean>(false);
      popupService.showPurchaseListPopup = new BehaviorSubject<boolean>(false);
      popupService.showIndustrySwitcherPopup = new BehaviorSubject<boolean>(false);
      component.ngOnInit();
      component.popupVisible$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });

    it('should call popupVisible$ for info type of popup', () => {
      popupService.showInfoPopup = new BehaviorSubject<boolean>(true);
      popupService.showProjectPopup = new BehaviorSubject<boolean>(false);
      popupService.showFiltersPopup = new BehaviorSubject<boolean>(false);
      popupService.showProductPopup = new BehaviorSubject<boolean>(false);
      popupService.showQuickSearchPopup = new BehaviorSubject<boolean>(false);
      popupService.showPurchaseListPopup = new BehaviorSubject<boolean>(false);
      popupService.showIndustrySwitcherPopup = new BehaviorSubject<boolean>(false);
      component.ngOnInit();
      component.popupVisible$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });

    it('should call popupVisible$ for filters type of popup', () => {
      popupService.showFiltersPopup = new BehaviorSubject<boolean>(true);
      popupService.showInfoPopup = new BehaviorSubject<boolean>(false);
      popupService.showProjectPopup = new BehaviorSubject<boolean>(false);
      popupService.showProductPopup = new BehaviorSubject<boolean>(false);
      popupService.showQuickSearchPopup = new BehaviorSubject<boolean>(false);
      popupService.showPurchaseListPopup = new BehaviorSubject<boolean>(false);
      popupService.showIndustrySwitcherPopup = new BehaviorSubject<boolean>(false);
      component.ngOnInit();
      component.popupVisible$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });

    it('should call popupVisible$ for product info type of popup', () => {
      popupService.showProductPopup = new BehaviorSubject<boolean>(true);
      popupService.showInfoPopup = new BehaviorSubject<boolean>(false);
      popupService.showProjectPopup = new BehaviorSubject<boolean>(false);
      popupService.showFiltersPopup = new BehaviorSubject<boolean>(false);
      popupService.showQuickSearchPopup = new BehaviorSubject<boolean>(false);
      popupService.showPurchaseListPopup = new BehaviorSubject<boolean>(false);
      popupService.showIndustrySwitcherPopup = new BehaviorSubject<boolean>(false);
      component.ngOnInit();
      component.popupVisible$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });

    it('should call popupVisible$ for quick search type of popup', () => {
      popupService.showQuickSearchPopup = new BehaviorSubject<boolean>(true);
      popupService.showInfoPopup = new BehaviorSubject<boolean>(false);
      popupService.showProjectPopup = new BehaviorSubject<boolean>(false);
      popupService.showFiltersPopup = new BehaviorSubject<boolean>(false);
      popupService.showProductPopup = new BehaviorSubject<boolean>(false);
      popupService.showPurchaseListPopup = new BehaviorSubject<boolean>(false);
      popupService.showIndustrySwitcherPopup = new BehaviorSubject<boolean>(false);
      component.ngOnInit();
      component.popupVisible$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });

    it('should call popupVisible$ for purchase list type of popup', () => {
      popupService.showPurchaseListPopup = new BehaviorSubject<boolean>(true);
      popupService.showQuickSearchPopup = new BehaviorSubject<boolean>(false);
      popupService.showInfoPopup = new BehaviorSubject<boolean>(false);
      popupService.showProjectPopup = new BehaviorSubject<boolean>(false);
      popupService.showFiltersPopup = new BehaviorSubject<boolean>(false);
      popupService.showProductPopup = new BehaviorSubject<boolean>(false);
      popupService.showIndustrySwitcherPopup = new BehaviorSubject<boolean>(false);
      component.ngOnInit();
      component.popupVisible$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });
  });

  it('should call popupVisible$ for industry switcher type of popup', () => {
    popupService.showIndustrySwitcherPopup = new BehaviorSubject<boolean>(true);
    popupService.showProjectPopup = new BehaviorSubject<boolean>(false);
    popupService.showInfoPopup = new BehaviorSubject<boolean>(false);
    popupService.showFiltersPopup = new BehaviorSubject<boolean>(false);
    popupService.showProductPopup = new BehaviorSubject<boolean>(false);
    popupService.showQuickSearchPopup = new BehaviorSubject<boolean>(false);
    popupService.showPurchaseListPopup = new BehaviorSubject<boolean>(false);
  
    component.ngOnInit();
  
    component.popupVisible$.subscribe((value) => {
      expect(value).toBe(true);
    });
  });

  describe('should modify popup class', () => {
    it('should add with footer to config class', () => {
      component.showFooter = true;
      component.setPopupConfig();
      const expectClassName = 'default-popup with-footer';
      expect(component.popupConfig.class).toEqual(expectClassName);
    });

    it('should add extend footer to config class', () => {
      component.showFooter = true;
      component.extendFooter = true;
      component.setPopupConfig();
      const expectClassName = 'default-popup with-footer extend-footer';
      expect(component.popupConfig.class).toEqual(expectClassName);
    });
  });
});
