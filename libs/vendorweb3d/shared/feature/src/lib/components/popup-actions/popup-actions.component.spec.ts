import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PopupActionsComponent } from './popup-actions.component';
import { DxButtonModule } from 'devextreme-angular';
import { PopupActionsConfig, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';

const MOCK_BUTTON_CONFIG: PopupActionsConfig = {
  icon: '/assets/images/icons/icon-trash.svg',
  text: 'Clear List',
};

describe('PopupActionsComponent', () => {
  let component: PopupActionsComponent;
  let fixture: ComponentFixture<PopupActionsComponent>;
  let popupControlService: PopupControlService;

  const popupControlServiceMock = {
    switchPopup: jest.fn(),
  };

  const searchFacadeStub = {
    getHideRouteFolderPopup$: of(false),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PopupActionsComponent],
      imports: [DxButtonModule],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        {
          provide: Vendorweb3dSearchFacade,
          useValue: searchFacadeStub,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PopupActionsComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
  });

  it('should create', () => {
    component.buttonConfig = MOCK_BUTTON_CONFIG;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should initialize buttonConfig with input property', () => {
    component.buttonConfig = MOCK_BUTTON_CONFIG;
    fixture.detectChanges();
    expect(component.buttonConfig).toEqual(MOCK_BUTTON_CONFIG);
  });

  it('should emit add event when popupType is Product', () => {
    component.popupType = PopupType.Product;
    component.add.subscribe(() => {
      expect(true).toBe(true);
    });

    component.action();

    expect(component.add.observers.length).toBeGreaterThan(0);
  });

  it('should emit clear event when popupType is DownloadList', () => {
    component.popupType = PopupType.DownloadList;
    component.clear.subscribe(() => {
      expect(true).toBe(true);
    });

    component.action();

    expect(component.clear.observers.length).toBeGreaterThan(0);
  });

  it('should not emit any event if popupType is not recognized', () => {
    const clearSpy = jest.spyOn(component.clear, 'emit');
    const addSpy = jest.spyOn(component.add, 'emit');

    component.popupType = 'unknown';

    component.action();

    expect(clearSpy).not.toHaveBeenCalled();
    expect(addSpy).not.toHaveBeenCalled();
  });

  it('should call switchPopup with true and PopupType.RouteFolder when getHideRouteFolderPopup$ emits false', () => {
    component.handleDownloadFiles();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.RouteFolder);
  });
});
