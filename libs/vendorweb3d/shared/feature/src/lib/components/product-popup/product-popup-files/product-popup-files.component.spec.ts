import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupFilesComponent } from './product-popup-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { of } from 'rxjs';
import { ImageFallbackDirective } from '../../../directives/image-fallback.directive';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

const MOCK_FILES: ProductDetailsFile[] = [
  { fileName: 'file1', fileType: 'itm', sizeInBytes: 60, image: 'test' },
  { fileName: 'file2', fileType: 'rfa', sizeInBytes: 160, image: 'test2' },
  { fileName: 'file3', fileType: 'rfa', sizeInBytes: 1234567, image: 'test3' },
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
      providers: [{ provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacadeMock }],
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

  it('should emit download event on onLoad', () => {
    const downloadSpy = jest.spyOn(component.download, 'emit');
    const mockEvent = { data: { id: '1' } };

    component.onLoad(mockEvent);
    expect(downloadSpy).toHaveBeenCalledWith('1');
  });

  it('should emit add event on onAdd', () => {
    const addSpy = jest.spyOn(component.add, 'emit');
    const mockEvent = { data: { id: 1 } };

    component.onAdd(mockEvent);
    expect(addSpy).toHaveBeenCalledWith(1);
  });

  it('should set product file image loaded state', () => {
    component.productFilesImageLoadStateMap = {};

    component.setFileImageLoadedState('testId');

    expect(component.productFilesImageLoadStateMap['testId']).toBeTruthy();
  });
});
