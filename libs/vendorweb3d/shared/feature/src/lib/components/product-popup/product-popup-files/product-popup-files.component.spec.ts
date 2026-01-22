import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ProductPopupFilesComponent } from './product-popup-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { MultiDownloadOptions, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { of } from 'rxjs';
import { ImageFallbackDirective } from '../../../directives/image-fallback.directive';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Column, RowClickEvent } from 'devextreme/ui/data_grid';

const MOCK_FILES: ProductDetailsFile[] = [
  { fileName: 'file1', fileType: 'itm', applicationVersion: null, image: 'test' },
  { fileName: 'file2', fileType: 'rfa', applicationVersion: 2024, image: 'test2' },
];

describe('ProductPopupFilesComponent', () => {
  let component: ProductPopupFilesComponent;
  let fixture: ComponentFixture<ProductPopupFilesComponent>;
  let downloadFilesFacadeMock: Partial<Vendorweb3dDownloadFilesFacade>;

  beforeEach(async () => {
    downloadFilesFacadeMock = {
      downloadsList$: of({ items: [], screenType: '', addedItemsCount: null }),
    };

    await TestBed.configureTestingModule({
      declarations: [ProductPopupFilesComponent, ImageFallbackDirective],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
      providers: [{ provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacadeMock },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupFilesComponent);
    component = fixture.componentInstance;
    component.files = MOCK_FILES;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dataSource with input files', () => {
    expect(component.dataSource).toEqual([...MOCK_FILES]);
  });

  it('should set icon based on hasExtendedAccess input', () => {
    component.hasExtendedAccess = true;
    component.ngOnInit();
    expect(component.icon).toBe('/assets/images/icons/list-alt-add-24.svg');

    component.hasExtendedAccess = false;
    component.ngOnInit();
    expect(component.icon).toBe('/assets/images/icons/download-list-no-access-icon.svg');
  });

  it('should set icon based on isAuthenticatedWithTIDButNoLicense input', () => {
    component.isAuthenticatedWithTIDButNoLicense = true;
    component.ngOnInit();
    expect(component.icon).toBe('/assets/images/icons/list-alt-add-24.svg');

    component.isAuthenticatedWithTIDButNoLicense = false;
    component.ngOnInit();
    expect(component.icon).toBe('/assets/images/icons/download-list-no-access-icon.svg');
  });

  it('should emit download event on onDownload', () => {
    const downloadSpy = jest.spyOn(component.download, 'emit');
    const rowClickEvent: RowClickEvent = {
      component: {} as RowClickEvent['component'],
      element: document.createElement('div'),
      model: {},
      data: { id: 1, fileType: 'rfa', applicationVersion: 2024 },
      key: '1',
      values: [],
      rowIndex: 0,
      columns: [] as Column[],
      rowType: 'data',
      rowElement: document.createElement('tr'),
      handled: false,
    };

    component.onDownload(rowClickEvent);
    expect(downloadSpy).toHaveBeenCalledWith({
      downloadOptions: { downloadOption: 'rfa', applicationVersion: 2024 },
      fileId: 1,
    });
  });

  it('should emit add event on onAddDownload', () => {
    const addSpy = jest.spyOn(component.add, 'emit');
    const rowClickEvent: RowClickEvent = {
      component: {} as RowClickEvent['component'],
      element: document.createElement('div'),
      model: {},
      data: { id: 1, fileType: 'itm', applicationVersion: null },
      key: '1',
      values: [],
      rowIndex: 0,
      columns: [] as Column[],
      rowType: 'data',
      rowElement: document.createElement('tr'),
      handled: false,
    };

    component.onAddDownload(rowClickEvent);
    expect(addSpy).toHaveBeenCalledWith({ downloadOption: 'itm', applicationVersion: null });
  });

  it('should set product file image loaded state', () => {
    component.productFilesImageLoadStateMap = {};

    component.setFileImageLoadedState('testId');

    expect(component.productFilesImageLoadStateMap['testId']).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should set selectedFileId to null when isAltchaStatusVisible is false', () => {
      component.selectedFileId = 1;

      component.ngOnChanges({
        isAltchaStatusVisible: {
          currentValue: false,
          previousValue: true,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(component.selectedFileId).toBeNull();
    });

    it('should not change selectedFileId when isAltchaStatusVisible is true', () => {
      component.selectedFileId = 1;

      component.ngOnChanges({
        isAltchaStatusVisible: {
          currentValue: true,
          previousValue: false,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(component.selectedFileId).toBe(1);
    });

    it('should not change selectedFileId when isAltchaStatusVisible is missing', () => {
      component.selectedFileId = 1;

      component.ngOnChanges({});

      expect(component.selectedFileId).toBe(null);
    });
  });

  describe('onAddDownloadOption', () => {
    it('should set isAddDownloadExpanded to false and emit add event with given DownloadOptions', () => {
      component.isAddDownloadExpanded = true;
      const addSpy = jest.spyOn(component.add, 'emit');
      const downloadOptions = { downloadOption: MultiDownloadOptions.RFA, applicationVersion: 2024 };

      component.onAddDownloadOption(downloadOptions);

      expect(component.isAddDownloadExpanded).toBe(false);
      expect(addSpy).toHaveBeenCalledWith(downloadOptions);
    });
  });

  describe('onDownloadOption', () => {
    it('should set selectedFileId, set isDownloadExpanded to false, and emit download event', () => {
      component.isDownloadExpanded = true;
      const downloadSpy = jest.spyOn(component.download, 'emit');
      const downloadOptions = { downloadOption: MultiDownloadOptions.ITM, applicationVersion: null };
      const fileId = 123;

      component.onDownloadOption(downloadOptions, fileId);

      expect(component.selectedFileId).toBe(fileId);
      expect(component.isDownloadExpanded).toBe(false);
      expect(downloadSpy).toHaveBeenCalledWith({ downloadOptions, fileId });
    });
  });
});
