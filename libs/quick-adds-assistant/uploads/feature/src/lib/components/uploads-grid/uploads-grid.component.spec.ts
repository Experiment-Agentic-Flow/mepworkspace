import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadsGridComponent } from './uploads-grid.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule } from 'devextreme-angular/ui/nested';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('UploadsGridComponent', () => {
  let component: UploadsGridComponent;
  let fixture: ComponentFixture<UploadsGridComponent>;
  const mockUploads = [
    {
      id: 2,
      fileName: 'test2.csv',
      uploadedAt: new Date(),
      status: 'Processing',
      downloadUrl: 'ebrtbrtbrtrr',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UploadsGridComponent],
      imports: [DxDataGridModule, DxiColumnModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadsGridComponent);
    component = fixture.componentInstance;
    component.uploads = mockUploads;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
