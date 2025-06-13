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

      it('should set imageSource to advanced when isBasicActive=false and fileType is not rfa', () => {
        component.isBasicActive = false;
        component.fileType = 'itm';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced.svg');
      });

      it('should set imageSource to advanced-rfa when isBasicActive=false and fileType is rfa', () => {
        component.isBasicActive = false;
        component.fileType = 'rfa';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced-rfa.svg');
      });

      it('should set imageSource to basic when isBasicActive=true and fileType is not rfa', () => {
        component.isBasicActive = true;
        component.fileType = 'itm';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-basic.svg');
      });

      it('should set imageSource to basic when isBasicActive=true and fileType is rfa', () => {
        component.isBasicActive = true;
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
