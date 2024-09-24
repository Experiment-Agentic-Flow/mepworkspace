import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PopupFilesComponent } from './popup-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';

const MOCK_FILES: ProductFile[] = [
  { id: 1, fileName: 'File1.pdf', fileType: 'PDF', size: '600 KB' },
  { id: 2, fileName: 'File2.pdf', fileType: 'PDF', size: '600 KB' },
  { id: 3, fileName: 'File3.pdf', fileType: 'PDF', size: '600 KB' },
];

describe('PopupFilesComponent', () => {
  let component: PopupFilesComponent;
  let fixture: ComponentFixture<PopupFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PopupFilesComponent],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
    }).compileComponents();

    fixture = TestBed.createComponent(PopupFilesComponent);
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

  it('should emit the deleted file ID and update the files input', () => {
    jest.spyOn(component.deleteEvent, 'emit');

    const event = { data: { id: 1 } };
    component.onDelete(event);

    expect(component.deleteEvent.emit).toHaveBeenCalledWith(1);
  });

  it('should not delete an item if the id does not match', () => {
    const event = { data: { id: 4 } };
    component.onDelete(event);
    expect(component.dataSource).toEqual([...MOCK_FILES]);
  });

  it('should emit selected files on selection change', () => {
    const emitSpy = jest.spyOn(component.selectEvent, 'emit');

    const event = { selectedRowsData: [MOCK_FILES[0]] };
    component.onSelectionChanged(event);
    expect(emitSpy).toHaveBeenCalledWith(event.selectedRowsData);
  });
});
