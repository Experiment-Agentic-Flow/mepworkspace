import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserSettingsComponent } from './user-settings.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { DxDropDownButtonModule } from 'devextreme-angular';

describe('UserSettingsComponent', () => {
  let component: UserSettingsComponent;
  let fixture: ComponentFixture<UserSettingsComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [UserSettingsComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
      imports: [DxDropDownButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(UserSettingsComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize options correctly', () => {
    expect(component.options).toEqual([
      {
        ID: '1',
        Name: 'Download History',
      },
    ]);
  });

  it('should call openPopup when sendSelectionMethod is called', () => {
    const openPopupSpy = jest.spyOn(component, 'openPopup');
    component.sendSelectionMethod();
    expect(openPopupSpy).toHaveBeenCalled();
  });

  it('should call popupControlService.switchPopup with correct parameters when openPopup is called', () => {
    component.openPopup();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.DownloadHistory);
  });
});
