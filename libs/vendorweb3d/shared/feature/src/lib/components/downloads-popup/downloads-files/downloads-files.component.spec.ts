import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadsFilesComponent } from './downloads-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { ImageFallbackDirective } from '../../../directives/image-fallback.directive';
import { OptionChangedEvent } from 'devextreme/ui/data_grid';

const MOCK_FILES: ProductDetailsFile[] = [
  { id: '1', fileName: 'File1.pdf', fileType: 'PDF', image: '' },
  { id: '2', fileName: 'File2.pdf', fileType: 'PDF', image: '' },
  { id: '3', fileName: 'File3.pdf', fileType: 'PDF', image: '' },
];

describe('DownloadsFilesComponent', () => {
  let component: DownloadsFilesComponent;
  let fixture: ComponentFixture<DownloadsFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DownloadsFilesComponent, ImageFallbackDirective],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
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
    const emitSpy = jest.spyOn(component.deleteFile, 'emit');
    const event = { data: { id: 1 } };
    component.onDelete(event);
    expect(emitSpy).toHaveBeenCalledWith(1);
  });

  it('should emit the loaded file ID', () => {
    const emitSpy = jest.spyOn(component.loadFile, 'emit');
    const event = { data: { id: 2 } };
    component.onLoad(event);
    expect(emitSpy).toHaveBeenCalledWith(2);
  });

  it('should set product file image loaded state', () => {
    component.productFilesImageLoadStateMap = {};

    component.setFileImageLoadedState('testId');

    expect(component.productFilesImageLoadStateMap['testId']).toBeTruthy();
  });

  it('should clear file image loaded state', () => {
    component.productFilesImageLoadStateMap = {
      key1: 'testId',
      key2: 'testId2',
    };

    const mockEvent = {
      fullName: 'paging.pageIndex',
    } as OptionChangedEvent;

    component.clearProductFilesImageLoadStateMap(mockEvent);

    expect(Object.keys(component.productFilesImageLoadStateMap).length).toEqual(0);
  });

  it('should not clear file image loaded state for other events', () => {
    component.productFilesImageLoadStateMap = {
      key1: 'testId',
      key2: 'testId2',
    };

    const mockEvent = {
      fullName: 'some.other.option',
    } as OptionChangedEvent;

    component.clearProductFilesImageLoadStateMap(mockEvent);

    expect(Object.keys(component.productFilesImageLoadStateMap).length).toEqual(2);
  });
});
