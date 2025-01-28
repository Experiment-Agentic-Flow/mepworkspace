import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupFooterComponent } from './route-folder-popup-footer.component';
import { ValueChangedEvent } from 'devextreme/ui/check_box';
import { DxButtonModule, DxCheckBoxModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { PopupControlService } from '../../../services/popup/popup-control.service';
import { FormBuilder } from '@angular/forms';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { DownloadScreenType } from '@hcworkspace/vendorweb3d/shared/model';

describe('RouteFolderPopupFooterComponent', () => {
  let component: RouteFolderPopupFooterComponent;
  let fixture: ComponentFixture<RouteFolderPopupFooterComponent>;
  let popupControlService: PopupControlService;
  let downloadFilesService: DownloadFilesService;
  let downloadFilesFacadeMock: Partial<Vendorweb3dDownloadFilesFacade>;

  beforeEach(async () => {
    const popupControlServiceStub = MockService(PopupControlService, {
      setHideRoutePopup: jest.fn(),
    });

    const mockFileDownloadService = {
      downloadFilesInit: new Subject<boolean>(),
    };

    await TestBed.configureTestingModule({
      declarations: [RouteFolderPopupFooterComponent],
      imports: [DxCheckBoxModule, DxButtonModule],
      providers: [
        FormBuilder,
        { provide: PopupControlService, useValue: popupControlServiceStub },
        { provide: downloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacadeMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupFooterComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    downloadFilesService = TestBed.inject(DownloadFilesService);
    component.screenType = DownloadScreenType.ProductView;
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

  it('should call setHideRoutePopup with true when event value is true', () => {
    const event: ValueChangedEvent = { value: true } as ValueChangedEvent;
    component.onValueChanged(event);
    expect(component.hideRoutePopup).toBeTruthy();
  });

  it('should not call setHideRoutePopup when event value is false', () => {
    const event: ValueChangedEvent = { value: false } as ValueChangedEvent;
    component.onValueChanged(event);
    expect(component.hideRoutePopup).toBeFalsy();
  });
});
