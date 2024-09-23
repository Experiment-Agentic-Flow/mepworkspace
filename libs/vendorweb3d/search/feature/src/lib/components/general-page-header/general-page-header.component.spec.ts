import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeneralPageHeaderComponent } from './general-page-header.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

describe('GeneralPageHeaderComponent', () => {
  let component: GeneralPageHeaderComponent;
  let fixture: ComponentFixture<GeneralPageHeaderComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [GeneralPageHeaderComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(GeneralPageHeaderComponent);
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
