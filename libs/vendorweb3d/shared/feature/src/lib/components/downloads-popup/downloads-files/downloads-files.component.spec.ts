import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadsFilesComponent } from './downloads-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import { ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';

const MOCK_FILES: ProductDetailsFile[] = [
  { id: '1', fileName: 'File1.pdf', fileType: 'PDF', image: '' },
  { id: '2', fileName: 'File2.pdf', fileType: 'PDF', image: '' },
  { id: '3', fileName: 'File3.pdf', fileType: 'PDF', image: '' },
];

describe('DownloadsFilesComponent', () => {
  let component: DownloadsFilesComponent;
  let fixture: ComponentFixture<DownloadsFilesComponent>;
  let searchFacadeMock: Partial<Vendorweb3dSearchFacade>;

  beforeEach(async () => {
    searchFacadeMock = {
      downloadsList$: of([]),
    };

    await TestBed.configureTestingModule({
      declarations: [DownloadsFilesComponent, ImageFallbackDirective],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
      providers: [{ provide: Vendorweb3dSearchFacade, useValue: searchFacadeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsFilesComponent);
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

  it('should emit the deleted file ID', () => {
    const emitSpy = jest.spyOn(component.delete, 'emit');
    const event = { data: { id: 1 } };
    component.onDelete(event);
    expect(emitSpy).toHaveBeenCalledWith(1);
  });

  it('should emit the loaded file ID', () => {
    const emitSpy = jest.spyOn(component.load, 'emit');
    const event = { data: { id: 2 } };
    component.onLoad(event);
    expect(emitSpy).toHaveBeenCalledWith(2);
  });
});
