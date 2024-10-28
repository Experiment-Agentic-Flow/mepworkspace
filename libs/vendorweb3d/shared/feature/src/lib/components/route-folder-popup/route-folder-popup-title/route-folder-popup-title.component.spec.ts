import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupTitleComponent } from './route-folder-popup-title.component';
import { DownloadFilesService } from '@hcworkspace/vendorweb3d/shared/feature';
import { DxButtonModule } from 'devextreme-angular';

describe('RouteFolderPopupTitleComponent', () => {
  let component: RouteFolderPopupTitleComponent;
  let fixture: ComponentFixture<RouteFolderPopupTitleComponent>;
  let downloadFilesService: DownloadFilesService;

  beforeEach(() => {
    const downloadFilesServiceMock = {
      downloadFilesInit: { next: jest.fn() },
    };

    TestBed.configureTestingModule({
      declarations: [RouteFolderPopupTitleComponent],
      imports: [DxButtonModule],
      providers: [{ provide: DownloadFilesService, useValue: downloadFilesServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupTitleComponent);
    component = fixture.componentInstance;
    downloadFilesService = TestBed.inject(DownloadFilesService);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize routeFolders with correct values', () => {
    expect(component.routeFolders).toEqual([
      'Imperial',
      'Accessories',
      'ABB',
      'SS Pressure Transmitter Thrd',
      'Stainless Steel',
      'Pressure',
    ]);
  });

  describe('close', () => {
    it('should emit the closePopup event', () => {
      const closePopupSpy = jest.spyOn(component.closePopup, 'emit');
      component.close();
      expect(closePopupSpy).toHaveBeenCalled();
    });

    it('should call downloadFilesService.downloadFilesInit.next(true)', () => {
      const downloadFilesInitSpy = jest.spyOn(downloadFilesService.downloadFilesInit, 'next');
      component.close();
      expect(downloadFilesInitSpy).toHaveBeenCalledWith(true);
    });
  });
});
