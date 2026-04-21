import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilesGridComponent } from './files-grid.component';

describe('FilesGridComponent', () => {
  let component: FilesGridComponent;
  let fixture: ComponentFixture<FilesGridComponent>;

  const mockFiles = [
    {
      fileName: 'Easton Bussman.pdf',
      status: 'Ready',
      changes: 12,
      publicationType: 'ES',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilesGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FilesGridComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('files', mockFiles);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept files input data', () => {
    expect(component.files()).toEqual(mockFiles);
    expect(component.files()?.length).toBe(1);
    expect(component.files()?.[0].fileName).toBe('Easton Bussman.pdf');
    expect(component.files()?.[0].status).toBe('Ready');
  });

  it('should render the files grid container', () => {
    const gridElement = fixture.nativeElement.querySelector('.files-grid-container');

    expect(gridElement).toBeTruthy();
  });

  it('should execute executeFileAction without errors', () => {
    expect(() => component.executeFileAction('Merge' as any, mockFiles[0] as any)).not.toThrow();
  });
});
