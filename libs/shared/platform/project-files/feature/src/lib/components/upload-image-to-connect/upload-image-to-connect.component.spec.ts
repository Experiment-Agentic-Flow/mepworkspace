import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SimpleChange, SimpleChanges } from '@angular/core';
import { UploadImageToConnectComponent } from './upload-image-to-connect.component';

describe('UploadImageToConnectComponent', () => {
  let component: UploadImageToConnectComponent;
  let fixture: ComponentFixture<UploadImageToConnectComponent>;

  beforeEach(() => {
    component = undefined;

    TestBed.configureTestingModule({
      declarations: [UploadImageToConnectComponent],
    });
  });

  function createComponent() {
    fixture = TestBed.createComponent(UploadImageToConnectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should have accepted files extensions', () => {
    createComponent();

    expect(component.acceptedFilesExtensionsSting).toEqual('.png,.jpg,.jpeg');
  });

  describe('ngOnChanges()', () => {
    it('should click file input', () => {
      createComponent();

      const clickSpy = spyOn(component.fileInput.nativeElement, 'click');

      const simpleChanges: SimpleChanges = {
        isOpenFilesBrowser: new SimpleChange(false, true, true),
      };
      component.ngOnChanges(simpleChanges);

      expect(clickSpy).toHaveBeenCalledOnceWith();
    });

    it('should not click file input', () => {
      createComponent();

      const clickSpy = spyOn(component.fileInput.nativeElement, 'click');

      const simpleChanges: SimpleChanges = {
        isOpenFilesBrowser: new SimpleChange(false, false, true),
      };
      component.ngOnChanges(simpleChanges);

      expect(clickSpy).not.toHaveBeenCalled();
    });
  });

  describe('onOpenFiles()', () => {
    it('should emit close event', () => {
      createComponent();

      const eventEmitSpy = spyOn(component.onCloseFilesBrowser, 'emit');

      component.onOpenFiles({ target: { files: [new File([], 'file.png')] } } as any);

      expect(eventEmitSpy).toHaveBeenCalledOnceWith();
    });

    it('should display alert message if selected files has un-accepted extension', () => {
      createComponent();

      const alertSpy = spyOn(window, 'alert');

      component.onOpenFiles({ target: { files: [new File([], 'file.txt')] } } as any);

      expect(alertSpy).toHaveBeenCalledOnceWith('This file type is not accepted.');
    });

    it('should do nothing if file is not provided', () => {
      createComponent();

      const alertSpy = spyOn(window, 'alert');

      component.onOpenFiles({ target: {} } as any);

      expect(alertSpy).not.toHaveBeenCalled();
    });
  });

  describe('onCancel()', () => {
    it('should emit close event', () => {
      createComponent();

      const eventEmitSpy = spyOn(component.onCloseFilesBrowser, 'emit');

      component.onCancel();

      expect(eventEmitSpy).toHaveBeenCalledOnceWith();
    });
  });
});
