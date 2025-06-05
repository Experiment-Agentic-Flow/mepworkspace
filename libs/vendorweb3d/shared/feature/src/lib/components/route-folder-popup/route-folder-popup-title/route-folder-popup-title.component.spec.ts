import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupTitleComponent } from './route-folder-popup-title.component';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { DxButtonModule } from 'devextreme-angular';
import { DownloadScreenType } from '@hcworkspace/vendorweb3d/shared/model';
import { of } from 'rxjs';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

describe('RouteFolderPopupTitleComponent', () => {
  let component: RouteFolderPopupTitleComponent;
  let fixture: ComponentFixture<RouteFolderPopupTitleComponent>;
  let downloadFilesService: DownloadFilesService;

  beforeEach(() => {
    const downloadFilesServiceMock = {
      downloadFilesInit: { next: jest.fn() },
    };
    const mockSearchFacade = {
      getIsBasicTreeViewStucture$: of(true),
    };

    TestBed.configureTestingModule({
      declarations: [RouteFolderPopupTitleComponent],
      imports: [DxButtonModule],
      providers: [
        { provide: DownloadFilesService, useValue: downloadFilesServiceMock },
        { provide: Vendorweb3dSearchFacade, useValue: mockSearchFacade },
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
    describe('with isBasicActive=false', () => {
      let fixture: ComponentFixture<RouteFolderPopupTitleComponent>;
      let component: RouteFolderPopupTitleComponent;

      beforeEach(async () => {
        await TestBed.resetTestingModule().configureTestingModule({
          declarations: [RouteFolderPopupTitleComponent],
          imports: [DxButtonModule],
          providers: [
            { provide: DownloadFilesService, useValue: { downloadFilesInit: { next: jest.fn() } } },
            { provide: Vendorweb3dSearchFacade, useValue: { getIsBasicTreeViewStucture$: of(false) } },
          ],
        }).compileComponents();

        fixture = TestBed.createComponent(RouteFolderPopupTitleComponent);
        component = fixture.componentInstance;
      });

      it('should set imageSource to advanced svg when isBasicActive is false and fileType is not rfa', () => {
        component.fileType = 'pdf';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced.svg');
      });

      it('should set imageSource to advanced-rfa svg when isBasicActive is false and fileType is rfa', () => {
        component.fileType = 'rfa';
        fixture.detectChanges();
        expect(component.imageSource).toBe('/assets/images/structure-files-advanced-rfa.svg');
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
