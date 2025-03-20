import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupComponent } from './route-folder-popup.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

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

  it('should call switchPopup on handlePopupHiding', () => {
    component.handlePopupHiding();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.RouteFolder);
  });
});
