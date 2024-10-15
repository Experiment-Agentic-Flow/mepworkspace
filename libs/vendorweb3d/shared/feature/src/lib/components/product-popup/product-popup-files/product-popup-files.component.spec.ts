import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupFilesComponent } from './product-popup-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';

const MOCK_FILES: ProductFile[] = [
  { id: 1, fileName: 'File1.pdf', fileType: 'PDF', size: '600 KB' },
  { id: 2, fileName: 'File2.pdf', fileType: 'PDF', size: '600 KB' },
  { id: 3, fileName: 'File3.pdf', fileType: 'PDF', size: '600 KB' },
];

describe('ProductPopupFilesComponent', () => {
  let component: ProductPopupFilesComponent;
  let fixture: ComponentFixture<ProductPopupFilesComponent>;
  let searchFacadeMock: Partial<Vendorweb3dSearchFacade>;

  beforeEach(async () => {
    searchFacadeMock = {
      downloadsList$: of([])
    };

    await TestBed.configureTestingModule({
      declarations: [ProductPopupFilesComponent],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
      providers: [
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeMock },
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
