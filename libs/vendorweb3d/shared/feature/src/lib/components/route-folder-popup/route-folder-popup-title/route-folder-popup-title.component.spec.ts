import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouteFolderPopupTitleComponent } from './route-folder-popup-title.component';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { DxButtonModule } from 'devextreme-angular';
import { DownloadScreenType } from '@hcworkspace/vendorweb3d/shared/model';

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
      providers: [
        { provide: DownloadFilesService, useValue: downloadFilesServiceMock },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupTitleComponent);
    component = fixture.componentInstance;
    downloadFilesService = TestBed.inject(DownloadFilesService);
    component.screenType = DownloadScreenType.ProductView;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('RouteFolderPopupTitleComponent', () => {
    describe('setImageSource - onInit', () => {
      it('should set imageSource to advanced when isBasicTreeStructure=false', () => {
        component.isBasicTreeStructure = false;
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced.svg');
      });

      it('should set imageSource to basic when isBasicTreeStructure=true', () => {
        component.isBasicTreeStructure = true;
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-basic.svg');
      });
    });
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
      expect(downloadFilesInitSpy).toHaveBeenCalledWith({
        initDownload: true,
        screenType: DownloadScreenType.ProductView,
      });
    });
  });
});
