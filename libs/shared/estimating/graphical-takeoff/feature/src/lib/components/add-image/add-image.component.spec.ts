import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageAnnotationProcessor } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { AddImageComponent } from './add-image.component';

describe('AddImageComponent', () => {
  let component: AddImageComponent;
  let fixture: ComponentFixture<AddImageComponent>;
  let imageAnnotationProcessor: ImageAnnotationProcessor;
  let mepToastService: MepToastService;

  beforeEach(() => {
    component = undefined;

    imageAnnotationProcessor = MockService(ImageAnnotationProcessor);
    imageAnnotationProcessor.uploadFile = jasmine
      .createSpy('ImageAnnotationProcessor.uploadFile')
      .and.resolveTo(Promise.resolve('connect-file-id'));

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [AddImageComponent],
      providers: [
        { provide: ImageAnnotationProcessor, useValue: imageAnnotationProcessor },
        { provide: MepToastService, useValue: mepToastService },
      ],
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

  it('should have accepted files extensions', () => {
    createComponent();

    expect(component.acceptedFilesExtensionsString).toEqual('.png,.jpg,.jpeg');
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

    it('should display toaster if selected files has un-accepted extension', async () => {
      createComponent();
      await component.onOpenFiles({ target: { files: [new File([], 'file.txt')] } } as any);

      expect(mepToastService.warning).toHaveBeenCalledOnceWith(
        'projectFilesFeature.uploadImagesToConnect.acceptedImageTypes'
      );
    });

    it('should do nothing if file is not provided', async () => {
      createComponent();

      await component.onOpenFiles({ target: {} } as any);

      expect(imageAnnotationProcessor.uploadFile).not.toHaveBeenCalled();
    });

    it('should upload file to connect', async () => {
      createComponent();

      const file = new File([], 'file.png');
      const input = {
        value: 'File list',
        files: [file] as any,
      } as HTMLInputElement;
      const event = { target: input as EventTarget } as Event;

      await component.onOpenFiles(event);

      expect(imageAnnotationProcessor.uploadFile).toHaveBeenCalledOnceWith(file);
    });

    it('should emit image uploaded event', async () => {
      createComponent();

      const onImageUploadedEmitSpy = spyOn(component.onImageUploaded, 'emit');

      const file = new File([], 'file.png');
      const input = {
        value: 'File list',
        files: [file] as any,
      } as HTMLInputElement;
      const event = { target: input as EventTarget } as Event;

      await component.onOpenFiles(event);

      expect(onImageUploadedEmitSpy).toHaveBeenCalledOnceWith('connect-file-id');
    });

    it('should reset input value', async () => {
      createComponent();

      const file = new File([], 'file.png');
      const input = {
        value: 'File list',
        files: [file] as any,
      } as HTMLInputElement;
      const event = { target: input as EventTarget } as Event;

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
