import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Directive, Input, signal, provideZoneChangeDetection } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ImageService, ImageToSvgConverter } from '@hcworkspace/shared/utilities/image';
import { PdfLoader, PdfRenderer } from '@hcworkspace/shared/utilities/pdf';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { SymbolPointCreateComponent } from './symbol-point-create.component';

@Directive({
  selector: '[mepUniqueItemName]',
  standalone: false,
})
class UniqueItemNameStubDirective {
  @Input('mepUniqueItemName') originalName;
  @Input('sourceListToCompare') sourceList$;

  validate() {
    return true;
  }
}

describe('SymbolPointCreateComponent', () => {
  let imageService: ImageService;
  let imageToSvgConverter: ImageToSvgConverter;
  let pdfLoader: PdfLoader;
  let pdfRenderer: PdfRenderer;
  let symbolPointsFacade: SymbolPointsFacade;

  beforeEach(() => {
    imageService = MockService(ImageService, {});

    imageToSvgConverter = MockService(ImageToSvgConverter, {});

    pdfLoader = MockService(PdfLoader, {});

    pdfRenderer = MockService(PdfRenderer, {});

    symbolPointsFacade = MockService(SymbolPointsFacade, {
      activeContext: signal<SymbolPointContext>({ type: SymbolPointContextType.none }),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
        MockModule(ReactiveFormsModule),
        MockModule(FormsModule),
      ],
      declarations: [SymbolPointCreateComponent, UniqueItemNameStubDirective, MockDirective(SpinnerDirective)],
      providers: [
        { provide: ImageService, useValue: imageService },
        { provide: ImageToSvgConverter, useValue: imageToSvgConverter },
        { provide: PdfLoader, useValue: pdfLoader },
        { provide: PdfRenderer, useValue: pdfRenderer },
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        provideZoneChangeDetection(),
      ],
    });

    //reset created components
    fixture = undefined;
    component = undefined;
  });

  let component: SymbolPointCreateComponent;
  let fixture: ComponentFixture<SymbolPointCreateComponent>;

  function createComponent() {
    fixture = TestBed.createComponent(SymbolPointCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  function flushPromises() {
    return new Promise((resolve, reject) => setTimeout(resolve, 0));
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('when the context type is defining', () => {
    it('should call getImageDataFromPng and convert image to svg when sourcePdfUrl is not defined', async () => {
      const pdfLoaderIsSupportedSpy = jest.spyOn(pdfLoader, 'isSupported', 'get').mockReturnValue(false);

      const context: SymbolPointContext = {
        type: SymbolPointContextType.defining,
        area: {
          patternWidth: 100,
          patternHeight: 100,
          patternX: 0,
          patternY: 0,
        },
        sourcePngUrl: 'url-to-source-png',
      };

      jest
        .spyOn(imageService, 'getCroppedImageData')
        .mockResolvedValue({ data: 'test', colorSpace: '', width: '', height: '' } as any);

      jest.spyOn(imageToSvgConverter, 'imageDataToSvg').mockResolvedValue('svg-image');

      createComponent();

      symbolPointsFacade.activeContext.set(context);

      fixture.detectChanges();
      await flushPromises();

      expect(imageService.getCroppedImageData).toHaveBeenCalledWith(
        { width: 100, height: 100, x: 0, y: 0 },
        'url-to-source-png'
      );
      expect(component.svgSymbolContent).toBe('svg-image');
      expect(pdfLoaderIsSupportedSpy).not.toHaveBeenCalled();
    });

    it('should call getImageDataFromPng and convert image to svg when sourcePdfUrl is defined but pdfLoader is not supported', async () => {
      const pdfLoaderIsSupportedSpy = jest.spyOn(pdfLoader, 'isSupported', 'get').mockReturnValue(false);

      const context: SymbolPointContext = {
        type: SymbolPointContextType.defining,
        area: {
          patternWidth: 100,
          patternHeight: 100,
          patternX: 0,
          patternY: 0,
        },
        sourcePngUrl: 'url-to-source-png',
        sourcePdfUrl: 'url-to-source-pdf',
      };

      jest
        .spyOn(imageService, 'getCroppedImageData')
        .mockResolvedValue({ data: 'test', colorSpace: '', width: '', height: '' } as any);

      jest.spyOn(imageToSvgConverter, 'imageDataToSvg').mockResolvedValue('svg-image');

      createComponent();

      symbolPointsFacade.activeContext.set(context);

      fixture.detectChanges();
      await flushPromises();

      expect(pdfLoaderIsSupportedSpy).toHaveBeenCalledTimes(1);
      expect(imageService.getCroppedImageData).toHaveBeenCalledWith(
        { width: 100, height: 100, x: 0, y: 0 },
        'url-to-source-png'
      );
      expect(component.svgSymbolContent).toBe('svg-image');
    });

    it('should call renderPdfToCanvas and convert canvas to image when sourcePdfUrl is defined and pdfLoader is supported', async () => {
      const pdfLoaderIsSupportedSpy = jest.spyOn(pdfLoader, 'isSupported', 'get').mockReturnValue(true);

      const context: SymbolPointContext = {
        type: SymbolPointContextType.defining,
        area: {
          patternWidth: 100,
          patternHeight: 100,
          patternX: 0,
          patternY: 0,
        },
        sourcePdfUrl: 'url-to-source-pdf',
        sourcePngUrl: 'url-to-source-png',
      };

      jest.spyOn(pdfRenderer, 'renderPdfToCanvas').mockResolvedValue({
        getContext: () => ({
          getImageData: () => ({ data: 'test', colorSpace: '', width: '', height: '' }) as any,
        }),
        width: 100,
        height: 100,
      } as any);

      jest.spyOn(imageToSvgConverter, 'imageDataToSvg').mockResolvedValue('svg-image');

      createComponent();

      symbolPointsFacade.activeContext.set(context);

      fixture.detectChanges();
      await flushPromises();

      expect(pdfLoaderIsSupportedSpy).toHaveBeenCalledTimes(1);
      expect(pdfRenderer.renderPdfToCanvas).toHaveBeenCalledWith('url-to-source-pdf', 150, {
        height: 300,
        left: -150,
        origin: 'bottom-left',
        scale: 3,
        top: 150,
        width: 300,
        xOrientation: 'left-to-right',
        yOrientation: 'bottom-to-top',
      });
      expect(imageToSvgConverter.imageDataToSvg).toHaveBeenCalledWith({
        data: 'test',
        colorSpace: '',
        width: '',
        height: '',
      });
      expect(component.svgSymbolContent).toBe('svg-image');
    });
  });

  describe('cancel', () => {
    it('should call set on activeContext with type none when cancel is called', () => {
      createComponent();

      jest.spyOn(component.symbolPointCreateForm, 'reset');

      component.cancel();

      expect(symbolPointsFacade.activeContext().type).toBe(SymbolPointContextType.none);
      fixture.detectChanges();
      expect(component.submitted).toBeFalsy();
      expect(component.symbolPointCreateForm.reset).toHaveBeenCalled();
      expect(component.svgSymbolContent).toBeUndefined();
    });
  });

  describe('editSelection', () => {
    it('should call set on activeContext with type drawing when editSelection is called', () => {
      createComponent().editSelection();

      expect(symbolPointsFacade.activeContext().type).toBe(SymbolPointContextType.drawing);
    });
  });

  describe('onCreateSymbolPoint', () => {
    it('should call createCompanySymbolPoint on symbolPointsFacade with the correct arguments', () => {
      createComponent();

      jest.spyOn(symbolPointsFacade, 'createCompanySymbolPoint');
      jest.spyOn(component.symbolPointCreateForm, 'reset');

      component.symbolPointCreateForm.setValue({ symbolName: 'test-symbol' });
      component.svgSymbolContent = 'test-svg';

      component.onCreateSymbolPoint();

      expect(symbolPointsFacade.createCompanySymbolPoint).toHaveBeenCalledWith('test-symbol', 'test-svg');

      expect(symbolPointsFacade.activeContext().type).toBe(SymbolPointContextType.none);
      fixture.detectChanges();
      expect(component.submitted).toBeFalsy();
      expect(component.symbolPointCreateForm.reset).toHaveBeenCalled();
      expect(component.svgSymbolContent).toBeUndefined();
    });

    it('should not call createCompanySymbolPoint on symbolPointsFacade when the form is invalid', () => {
      createComponent();

      jest.spyOn(symbolPointsFacade, 'createCompanySymbolPoint');

      component.symbolPointCreateForm.setValue({ symbolName: '' });
      component.svgSymbolContent = 'test-svg';

      component.onCreateSymbolPoint();

      expect(symbolPointsFacade.createCompanySymbolPoint).not.toHaveBeenCalled();
    });

    it('should not call createCompanySymbolPoint on symbolPointsFacade when svgSymbolContent is not set', () => {
      createComponent();

      jest.spyOn(symbolPointsFacade, 'createCompanySymbolPoint');

      component.symbolPointCreateForm.setValue({ symbolName: 'test-symbol' });

      component.onCreateSymbolPoint();

      expect(symbolPointsFacade.createCompanySymbolPoint).not.toHaveBeenCalled();
    });
  });

  describe('formControls', () => {
    it('should return the form controls', () => {
      createComponent();

      component.symbolPointCreateForm.setValue({ symbolName: 'test-symbol' });

      expect(component.formControls).toEqual({ symbolName: component.symbolPointCreateForm.controls.symbolName });
    });
  });
});
