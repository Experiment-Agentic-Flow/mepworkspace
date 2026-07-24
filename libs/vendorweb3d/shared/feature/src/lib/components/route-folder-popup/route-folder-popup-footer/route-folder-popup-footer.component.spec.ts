import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupFooterComponent } from './route-folder-popup-footer.component';
import { ValueChangedEvent } from 'devextreme/ui/check_box';
import { DxButtonModule, DxCheckBoxModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { PopupControlService } from '../../../services/popup/popup-control.service';
import { FormBuilder } from '@angular/forms';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ChallengeService, Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { DownloadScreenType } from '@hcworkspace/vendorweb3d/shared/model';

describe('RouteFolderPopupFooterComponent', () => {
  let component: RouteFolderPopupFooterComponent;
  let fixture: ComponentFixture<RouteFolderPopupFooterComponent>;
  let downloadFilesService: DownloadFilesService;

  let downloadFilesFacadeMock: Vendorweb3dDownloadFilesFacade;

  beforeEach(async () => {
    const popupControlServiceStub = MockService(PopupControlService, {
      setHideRoutePopup: jest.fn(),
    });

    const mockFileDownloadService = {
      downloadFilesInit: new Subject<boolean>(),
    };

    downloadFilesFacadeMock = MockService(Vendorweb3dDownloadFilesFacade, {
      routePopupDoNotShow: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [RouteFolderPopupFooterComponent],
      imports: [DxCheckBoxModule, DxButtonModule],
      providers: [
        FormBuilder,
        { provide: PopupControlService, useValue: popupControlServiceStub },
        { provide: downloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacadeMock },
        { provide: ChallengeService, useFactory: () => {} },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupFooterComponent);
    component = fixture.componentInstance;
    downloadFilesService = TestBed.inject(DownloadFilesService);
    component.screenType = DownloadScreenType.ProductView;
    downloadFilesFacadeMock = TestBed.inject(Vendorweb3dDownloadFilesFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when close is called', () => {
    jest.spyOn(component.closePopup, 'emit');
    jest.spyOn(downloadFilesService.downloadFilesInit, 'next');
    component.close();
    expect(component.closePopup.emit).toHaveBeenCalled();
    expect(downloadFilesService.downloadFilesInit.next).toHaveBeenCalledWith({
      initDownload: true,
      screenType: DownloadScreenType.ProductView,
    });
  });

  describe('onValueChanged', () => {
    it('should call routePopupDoNotShow with the event value when value is truthy', () => {
      const event: ValueChangedEvent = { value: true } as ValueChangedEvent;
      component.onValueChanged(event);
      expect(downloadFilesFacadeMock.routePopupDoNotShow).toHaveBeenCalledWith(true);
    });

    it('should call routePopupDoNotShow with the event value when value is falsy', () => {
      const event: ValueChangedEvent = { value: false } as ValueChangedEvent;
      component.onValueChanged(event);
      expect(downloadFilesFacadeMock.routePopupDoNotShow).toHaveBeenCalledWith(false);
    });
  });
});
