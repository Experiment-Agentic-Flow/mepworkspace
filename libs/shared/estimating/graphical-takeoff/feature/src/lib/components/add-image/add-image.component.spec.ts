import { SimpleChange, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import {
  ImageAnnotationProcessor,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AddImageWithoutConnectComponent } from '../add-image-without-connect/add-image-without-connect.component';
import { AddImageComponent } from './add-image.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('AddImageComponent', () => {
  let component: AddImageComponent;
  let fixture: ComponentFixture<AddImageComponent>;
  let estimatesFacade: EstimatesFacade;
  let imageAnnotationProcessor: ImageAnnotationProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    component = undefined;

    estimatesFacade = MockService(EstimatesFacade, {
      isEstimateLinkedToProject$: EMPTY,
    });

    imageAnnotationProcessor = MockService(ImageAnnotationProcessor, {
      acceptedFilesExtensions: ['png', 'jpg', 'jpeg'],
    });
    imageAnnotationProcessor.createImageAnnotation = jest.fn().mockResolvedValue(Promise.resolve('connect-file-id'));

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      showAddImageNoProjectPopup$: EMPTY,
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    TestBed.configureTestingModule({
      declarations: [AddImageComponent, MockComponent(AddImageWithoutConnectComponent)],
      providers: [
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: ImageAnnotationProcessor, useValue: imageAnnotationProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        provideZoneChangeDetection(),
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

  describe('ngOnChanges()', () => {
    it('should click file input when estimate is linked to a project', () => {
      estimatesFacade.isEstimateLinkedToProject$ = of(true);
      createComponent();

      const clickSpy = jest.spyOn(component.fileInput.nativeElement, 'click');

      const simpleChanges: SimpleChanges = {
        isOpen: new SimpleChange(false, true, true),
      };
      component.ngOnChanges(simpleChanges);

      expect(clickSpy).toHaveBeenCalledExactlyOnceWith();
    });

    it('should not click file input', () => {
      createComponent();

      const clickSpy = jest.spyOn(component.fileInput.nativeElement, 'click');

      const simpleChanges: SimpleChanges = {
        isOpen: new SimpleChange(false, false, true),
      };
      component.ngOnChanges(simpleChanges);

      expect(clickSpy).not.toHaveBeenCalled();
    });
  });

  it('should call toggleAddImageNoProjectPopup with true when estimate is not linked to a project', () => {
    estimatesFacade.isEstimateLinkedToProject$ = of(false);
    createComponent();
    const clickSpy = jest.spyOn(component.fileInput.nativeElement, 'click');
    const onCloseSpy = jest.spyOn(component.onClose, 'emit');

    const simpleChanges: SimpleChanges = {
      isOpen: new SimpleChange(false, true, true),
    };
    component.ngOnChanges(simpleChanges);

    expect(clickSpy).not.toHaveBeenCalled();
    expect(sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup).toHaveBeenCalledWith(true);
    expect(onCloseSpy).toHaveBeenCalledExactlyOnceWith();
  });

  describe('onOpenFiles()', () => {
    it('should emit close event', async () => {
      createComponent();

      const closeSpy = jest.spyOn(component.onClose, 'emit');

      await component.onOpenFiles({ target: { files: [new File([], 'file.png')] } } as any);

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(closeSpy).toHaveBeenCalled();
    });

    it('should do nothing if file is not provided', async () => {
      createComponent();

      await component.onOpenFiles({ target: {} } as any);

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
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

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(imageAnnotationProcessor.createImageAnnotation).toHaveBeenCalledExactlyOnceWith(file);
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

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(input.value).toEqual('');
    });

    it('should reset input value when upload file failed', async () => {
      const file = new File([], 'file.png');
      const input = {
        value: 'File list',
        files: [file] as any,
      } as HTMLInputElement;
      const event = { target: input as EventTarget } as Event;
      imageAnnotationProcessor.createImageAnnotation = jest.fn().mockReturnValue(new Error('Failed to upload file'));

      createComponent();

      await component.onOpenFiles(event);

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(input.value).toEqual('');
    });
  });

  describe('onCancel()', () => {
    it('should emit close event', () => {
      createComponent();

      const closeSpy = jest.spyOn(component.onClose, 'emit');

      component.onCancel();

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(closeSpy).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe('onCloseAddImageNoProjectPopup', () => {
    it('should toggleAddImageNoProjectPopup with false', () => {
      createComponent();
      const closeSpy = jest.spyOn(component.onClose, 'emit');

      component.onCloseAddImageNoProjectPopup();

      expect(closeSpy).toHaveBeenCalledExactlyOnceWith();
      expect(sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup).toHaveBeenCalledWith(false);
    });
  });
});
