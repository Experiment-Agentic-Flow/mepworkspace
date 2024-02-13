import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { UploadImageToConnectComponent } from './upload-image-to-connect.component';

describe('UploadImageToConnectComponent', () => {
  let component: UploadImageToConnectComponent;
  let fixture: ComponentFixture<UploadImageToConnectComponent>;
  let projectFilesFacade: ProjectFilesFacade;
  let mepToastService: MepToastService;

  beforeEach(() => {
    component = undefined;

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    projectFilesFacade = MockService(ProjectFilesFacade);
    spyOnAllFunctions(projectFilesFacade);
    projectFilesFacade.getOrCreateLiveCountImagesFolder = jasmine
      .createSpy('ProjectFilesFacade.getOrCreateLiveCountImagesFolder')
      .and.resolveTo('folder-id');
    projectFilesFacade.uploadFileToConnect = jasmine
      .createSpy('ProjectFilesFacade.uploadFileToConnect')
      .and.resolveTo({ connectFileIdPromise: Promise.resolve('connect-file-id') });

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
      declarations: [UploadImageToConnectComponent],
      providers: [
        { provide: ProjectFilesFacade, useValue: projectFilesFacade },
        { provide: MepToastService, useValue: mepToastService },
      ],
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
    it('should emit close event', async () => {
      createComponent();

      const eventEmitSpy = spyOn(component.onCloseFilesBrowser, 'emit');

      await component.onOpenFiles({ target: { files: [new File([], 'file.png')] } } as any);

      expect(eventEmitSpy).toHaveBeenCalledOnceWith();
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

      expect(projectFilesFacade.getOrCreateLiveCountImagesFolder).not.toHaveBeenCalled();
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

      expect(projectFilesFacade.getOrCreateLiveCountImagesFolder).toHaveBeenCalledOnceWith();
      expect(projectFilesFacade.uploadFileToConnect).toHaveBeenCalledOnceWith(file, 'folder-id');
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

    it('should do nothing if folder id is not provided', async () => {
      createComponent();

      const onImageUploadedSpy = spyOn(component.onImageUploaded, 'emit');

      projectFilesFacade.getOrCreateLiveCountImagesFolder = jasmine
        .createSpy('ProjectFilesFacade.getOrCreateLiveCountImagesFolder')
        .and.resolveTo(null);

      const file = new File([], 'file.png');
      const input = {
        value: 'File list',
        files: [file] as any,
      } as HTMLInputElement;
      const event = { target: input as EventTarget } as Event;

      await component.onOpenFiles(event);

      expect(projectFilesFacade.uploadFileToConnect).not.toHaveBeenCalled();
      expect(onImageUploadedSpy).not.toHaveBeenCalled();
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
