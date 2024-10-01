import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageHeaderComponent } from './home-page-header.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('HomePageHeaderComponent', () => {
  let component: HomePageHeaderComponent;
  let fixture: ComponentFixture<HomePageHeaderComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [HomePageHeaderComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageHeaderComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchPopup on popupControlService with correct parameters when openPopup is called', () => {
    component.openPopup();

    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.DownloadList);
  });
});
