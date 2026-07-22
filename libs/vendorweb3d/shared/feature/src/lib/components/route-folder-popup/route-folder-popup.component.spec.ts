import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupComponent } from './route-folder-popup.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

describe('RouteFolderPopupComponent', () => {
  let component: RouteFolderPopupComponent;
  let fixture: ComponentFixture<RouteFolderPopupComponent>;
  let popupControlService: PopupControlService;
  let isBasicTreeStructure$: BehaviorSubject<boolean>;

  const popupControlServiceMock = {
    switchPopup: jest.fn(),
    setData: jest.fn(),
  };

  beforeEach(async () => {
    isBasicTreeStructure$ = new BehaviorSubject<boolean>(false);

    const searchFacadeStub = {
      toggleTreeViewBasicStructure$: isBasicTreeStructure$.asObservable(),
    };

    await TestBed.configureTestingModule({
      declarations: [RouteFolderPopupComponent],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('subscribeToToggleTreeViewBasicStructure - onInit', () => {
    it('should set isBasicTreeStructure=true when observable emits true', () => {
      isBasicTreeStructure$.next(true);
      component.ngOnInit();

      expect(component.isBasicTreeStructure).toBe(true);
    });

    it('should set isBasicTreeStructure=false when observable emits false', () => {
      isBasicTreeStructure$.next(false);
      component.ngOnInit();

      expect(component.isBasicTreeStructure).toBe(false);
    });
  });

  it('should call switchPopup on handlePopupHiding', () => {
    component.handlePopupHiding();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.RouteFolder);
  });
});
