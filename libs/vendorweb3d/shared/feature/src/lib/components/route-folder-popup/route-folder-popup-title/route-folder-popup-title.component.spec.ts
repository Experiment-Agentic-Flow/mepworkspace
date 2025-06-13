import { ComponentFixture, TestBed } from '@angular/core/testing';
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
        { provide: DownloadFilesService, useValue: downloadFilesServiceMock }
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
      it('should set imageSource to advanced when isBasicTreeStucture=false and fileType is not rfa', () => {
        component.isBasicTreeStucture = false;
        component.fileType = 'itm';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced.svg');
      });

      it('should set imageSource to advanced-rfa when isBasicTreeStucture=false and fileType is rfa', () => {
        component.isBasicTreeStucture = false;
        component.fileType = 'rfa';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced-rfa.svg');
      });

      it('should set imageSource to basic when isBasicTreeStucture=true and fileType is not rfa', () => {
        component.isBasicTreeStucture = true;
        component.fileType = 'itm';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-basic.svg');
      });

      it('should set imageSource to basic when isBasicTreeStucture=true and fileType is rfa', () => {
        component.isBasicTreeStucture = true;
        component.fileType = 'rfa';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-basic-rfa.svg');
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
