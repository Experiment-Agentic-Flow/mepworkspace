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
    describe('with isBasicActive', () => {
      let fixture: ComponentFixture<RouteFolderPopupTitleComponent>;
      let component: RouteFolderPopupTitleComponent;

      beforeEach(async () => {
        await TestBed.resetTestingModule().configureTestingModule({
          declarations: [RouteFolderPopupTitleComponent],
          imports: [DxButtonModule],
          providers: [
            { provide: DownloadFilesService, useValue: { downloadFilesInit: { next: jest.fn() } } },
          ],
        }).compileComponents();

        fixture = TestBed.createComponent(RouteFolderPopupTitleComponent);
        component = fixture.componentInstance;
      });

      it('should set imageSource to advanced when isBasicActive is undefined in localStorage and fileType is not rfa', () => {
        component.fileType = 'itm';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced.svg');
      });

      it('should set imageSource to advanced when isBasicActive is false in localStorage and fileType is not rfa', () => {
        localStorage.setItem('isBasicTreeViewActive', 'false');
        component.fileType = 'itm';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced.svg');
      });

      it('should set imageSource to advanced-rfa when isBasicActive is false in localStorage and fileType is rfa', () => {
        localStorage.setItem('isBasicTreeViewActive', 'false');
        component.fileType = 'rfa';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced-rfa.svg');
      });

      it('should set imageSource to basic when isBasicActive is true in localStorage and fileType is not rfa', () => {
        localStorage.setItem('isBasicTreeViewActive', 'true');
        component.fileType = 'itm';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-basic.svg');
      });

      it('should set imageSource to basic when isBasicActive is true in localStorage and fileType is rfa', () => {
        localStorage.setItem('isBasicTreeViewActive', 'true');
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
