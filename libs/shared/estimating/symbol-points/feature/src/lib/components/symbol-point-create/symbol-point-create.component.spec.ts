import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Directive, Input, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ImageService, ImageToSvgConverter } from '@hcworkspace/shared/utilities/image';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { SymbolPointCreateComponent } from './symbol-point-create.component';

@Directive({ selector: '[mepUniqueItemName]' })
class UniqueItemNameStubDirective {
  @Input('mepUniqueItemName') originalName;
  @Input('sourceListToCompare') sourceList$;

  validate() {
    return true;
  }
}

describe('SymbolPointCreateComponent', () => {
  let component: SymbolPointCreateComponent;
  let fixture: ComponentFixture<SymbolPointCreateComponent>;
  let symbolPointsFacade: SymbolPointsFacade;
  let imageService: ImageService;
  let imageToSvgConverter: ImageToSvgConverter;

  beforeEach(() => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      activeContext: signal<SymbolPointContext>({ type: SymbolPointContextType.none }),
    });
    imageService = MockService(ImageService, {});
    imageToSvgConverter = MockService(ImageToSvgConverter, {});

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
        SharedLegacyUiModule,
        ReactiveFormsModule,
        FormsModule,
      ],
      declarations: [SymbolPointCreateComponent, UniqueItemNameStubDirective],
      providers: [
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        { provide: ImageService, useValue: imageService },
        { provide: ImageToSvgConverter, useValue: imageToSvgConverter },
      ],
    });

    symbolPointsFacade.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });
  });

  function createComponent() {
    fixture = TestBed.createComponent(SymbolPointCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should call getCroppedImageData and convert image to svg when the context type is defining', async () => {
    const context = {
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
      .mockReturnValue(Promise.resolve({ data: 'test', colorSpace: '', width: '', height: '' } as any));

    jest.spyOn(imageToSvgConverter, 'imageDataToSvg').mockReturnValue(Promise.resolve('svg-image'));

    createComponent();

    symbolPointsFacade.activeContext.set(context);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(imageService.getCroppedImageData).toHaveBeenCalledWith(
      { width: 100, height: 100, x: 0, y: 0 },
      'url-to-source-png',
      0,
      0
    );
    expect(component.svgSymbolContent).toBe('svg-image');
  });

  describe('cancel', () => {
    it('should call set on activeContext with type none when cancel is called', () => {
      createComponent();

      jest.spyOn(symbolPointsFacade.activeContext, 'set');
      jest.spyOn(component.symbolPointCreateForm, 'reset');

      component.cancel();

      expect(symbolPointsFacade.activeContext.set).toHaveBeenCalledWith({ type: SymbolPointContextType.none });
      expect(component.symbolPointCreateForm.reset).toHaveBeenCalled();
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
      expect(component.symbolPointCreateForm.reset).toHaveBeenCalled();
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
