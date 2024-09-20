import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PopupFilesComponent } from './popup-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';

const MOCK_FILES: ProductFile[] = [
  {
    id: 1,
    fileName: 'Pressure_Transmitter_MEPcontent_Frabo_ M_CM0350_INT-EN.rfa',
    fileType: 'PDF',
    size: '600 KB',
  },
  {
    id: 2,
    fileName: 'Pressure_Transmitter_MEPcontent_M_CM0350_INT-EN.ifc',
    fileType: 'PDF',
    size: '600 KB',
  },
  {
    id: 3,
    fileName: 'Pressure_Transmitter_MEPcontent_Frabo_Steel M_CM0350_INT-EN.rfa',
    fileType: 'PDF',
    size: '600 KB',
  },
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

  it('should delete an item from the dataSource', () => {
    const event = {
      data: {
        id: 1,
        fileName: 'Pressure_Transmitter_MEPcontent_Frabo_ M_CM0350_INT-EN.rfa',
        fileType: 'PDF',
        size: '600 KB',
      },
    };
    component.onDelete(event);
    expect(component.dataSource).toEqual([
      {
        id: 2,
        fileName: 'Pressure_Transmitter_MEPcontent_M_CM0350_INT-EN.ifc',
        fileType: 'PDF',
        size: '600 KB',
      },
      {
        id: 3,
        fileName: 'Pressure_Transmitter_MEPcontent_Frabo_Steel M_CM0350_INT-EN.rfa',
        fileType: 'PDF',
        size: '600 KB',
      },
    ]);
  });

  it('should not delete an item if the id does not match', () => {
    const event = { data: { id: 4 } };
    component.onDelete(event);
    expect(component.dataSource).toEqual([...MOCK_FILES]);
  });
});
