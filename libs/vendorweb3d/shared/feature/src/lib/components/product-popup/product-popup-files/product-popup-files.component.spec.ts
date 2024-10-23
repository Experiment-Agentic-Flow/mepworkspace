import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupFilesComponent } from './product-popup-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';

const MOCK_FILES: ProductDetailsFile[] = [
  { fileName: 'file1', fileType: 'itm', sizeInBytes: 60, image: 'test' },
  { fileName: 'file2', fileType: 'rfa', sizeInBytes: 160, image: 'test2' },
  { fileName: 'file3', fileType: 'rfa', sizeInBytes: 1234567, image: 'test3' },
];

describe('ProductPopupFilesComponent', () => {
  let component: ProductPopupFilesComponent;
  let fixture: ComponentFixture<ProductPopupFilesComponent>;
  let searchFacadeMock: Partial<Vendorweb3dSearchFacade>;

  beforeEach(async () => {
    searchFacadeMock = {
      downloadsList$: of([]),
    };

    await TestBed.configureTestingModule({
      declarations: [ProductPopupFilesComponent],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
      providers: [{ provide: Vendorweb3dSearchFacade, useValue: searchFacadeMock }],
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

  it('should emit selected files on selection change', () => {
    const emitSpy = jest.spyOn(component.selectEvent, 'emit');

    const event = { selectedRowsData: [MOCK_FILES[0]] };
    component.onSelectionChanged(event);
    expect(emitSpy).toHaveBeenCalledWith(event.selectedRowsData);
  });

  it('should unsubscribe on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
