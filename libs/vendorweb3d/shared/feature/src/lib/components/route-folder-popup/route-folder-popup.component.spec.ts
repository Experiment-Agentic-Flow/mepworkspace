import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupComponent } from './route-folder-popup.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

describe('RouteFolderPopupComponent', () => {
  let component: RouteFolderPopupComponent;
  let fixture: ComponentFixture<RouteFolderPopupComponent>;
  let popupControlService: PopupControlService;

  const popupControlServiceMock = {
    switchPopup: jest.fn(),
    setData: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RouteFolderPopupComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchPopup and setData on handlePopupHiding', () => {
    component.handlePopupHiding();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.RouteFolder);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
  });
});
