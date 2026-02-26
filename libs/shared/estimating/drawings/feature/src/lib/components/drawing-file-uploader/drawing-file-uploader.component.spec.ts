import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxFileUploaderComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { DrawingFileUploaderComponent } from './drawing-file-uploader.component';

describe('DrawingFileUploaderComponent', () => {
  let component: DrawingFileUploaderComponent;
  let fixture: ComponentFixture<DrawingFileUploaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DrawingFileUploaderComponent, MockComponent(DxFileUploaderComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingFileUploaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should emit fileUploaded event when uploadDrawings is called', () => {
    createComponent();

    const file = new File([''], 'filename');
    const emitSpy = jest.spyOn(component.fileUploaded, 'emit');
    component.uploadDrawings(file);
    expect(emitSpy).toHaveBeenCalledWith(file);
  });

  it('should set isDropZoneActive to true when onDropZoneEnter is called with correct id', () => {
    createComponent();

    const event = { dropZoneElement: { id: 'dropzone-external' } };
    component.onDropZoneEnter(event);
    expect(component.isDropZoneActive).toBe(true);
  });

  it('should set isDropZoneActive to false when onDropZoneLeave is called with correct id', () => {
    createComponent();

    const event = { dropZoneElement: { id: 'dropzone-external' } };
    component.isDropZoneActive = true;
    component.onDropZoneLeave(event);
    expect(component.isDropZoneActive).toBe(false);
  });
});
