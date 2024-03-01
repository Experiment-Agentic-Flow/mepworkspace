import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageAnnotationProcessor } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { AddImageComponent } from './add-image.component';

describe('AddImageComponent', () => {
  let component: AddImageComponent;
  let fixture: ComponentFixture<AddImageComponent>;
  let imageAnnotationProcessor: ImageAnnotationProcessor;

  beforeEach(() => {
    component = undefined;

    imageAnnotationProcessor = MockService(ImageAnnotationProcessor, {
      acceptedFilesExtensions: ['png', 'jpg', 'jpeg'],
    });
    imageAnnotationProcessor.createImageAnnotation = jasmine
      .createSpy('ImageAnnotationProcessor.uploadFile')
      .and.resolveTo(Promise.resolve('connect-file-id'));

    TestBed.configureTestingModule({
      declarations: [AddImageComponent],
      providers: [{ provide: ImageAnnotationProcessor, useValue: imageAnnotationProcessor }],
    });
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddImageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should click file input', () => {
      createComponent();

      const clickSpy = spyOn(component.fileInput.nativeElement, 'click');

      const simpleChanges: SimpleChanges = {
        isOpen: new SimpleChange(false, true, true),
      };
      component.ngOnChanges(simpleChanges);

      expect(clickSpy).toHaveBeenCalledOnceWith();
    });

    it('should not click file input', () => {
      createComponent();

      const clickSpy = spyOn(component.fileInput.nativeElement, 'click');

      const simpleChanges: SimpleChanges = {
        isOpen: new SimpleChange(false, false, true),
      };
      component.ngOnChanges(simpleChanges);

      expect(clickSpy).not.toHaveBeenCalled();
    });
  });

  describe('onOpenFiles()', () => {
    it('should emit close event', async () => {
      createComponent();

      const closeSpy = spyOn(component.onClose, 'emit');

      await component.onOpenFiles({ target: { files: [new File([], 'file.png')] } } as any);

      expect(closeSpy).toHaveBeenCalled();
    });

    it('should do nothing if file is not provided', async () => {
      createComponent();

      await component.onOpenFiles({ target: {} } as any);

      expect(imageAnnotationProcessor.createImageAnnotation).not.toHaveBeenCalled();
    });

    it('should upload file to connect', async () => {
      const file = new File([], 'file.png');
      const input = {
        value: 'File list',
        files: [file] as any,
      } as HTMLInputElement;
      const event = { target: input as EventTarget } as Event;

      createComponent();

      await component.onOpenFiles(event);

      expect(imageAnnotationProcessor.createImageAnnotation).toHaveBeenCalledOnceWith(file);
    });

    it('should reset input value', async () => {
      const file = new File([], 'file.png');
      const input = {
        value: 'File list',
        files: [file] as any,
      } as HTMLInputElement;
      const event = { target: input as EventTarget } as Event;

      createComponent();

      await component.onOpenFiles(event);

      expect(input.value).toEqual('');
    });

    it('should reset input value when upload file failed', async () => {
      const file = new File([], 'file.png');
      const input = {
        value: 'File list',
        files: [file] as any,
      } as HTMLInputElement;
      const event = { target: input as EventTarget } as Event;
      imageAnnotationProcessor.createImageAnnotation = jasmine
        .createSpy('ImageAnnotationProcessor.createImageAnnotation')
        .and.returnValue(new Error('Failed to upload file'));

      createComponent();

      await component.onOpenFiles(event);

      expect(input.value).toEqual('');
    });
  });

  describe('onCancel()', () => {
    it('should emit close event', () => {
      createComponent();

      const closeSpy = spyOn(component.onClose, 'emit');

      component.onCancel();

      expect(closeSpy).toHaveBeenCalledOnceWith();
    });
  });
});
