import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';

import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import {
  SymbolPoint,
  SymbolPointContext,
  SymbolPointContextType,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { SymbolPointCreateComponent } from './symbol-point-create.component';
import { signal } from '@angular/core';
import { DxPopupModule } from 'devextreme-angular';
import { ImageService } from '@hcworkspace/shared/utilities/image';

describe('SymbolPointCreateComponent', () => {
  let component: SymbolPointCreateComponent;
  let fixture: ComponentFixture<SymbolPointCreateComponent>;
  let symbolPointsFacade: SymbolPointsFacade;
  let imageService: ImageService;

  beforeEach(() => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      activeContext: signal<SymbolPointContext>({ type: SymbolPointContextType.none }),
    });
    imageService = MockService(ImageService, {});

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
      ],
      declarations: [SymbolPointCreateComponent],
      providers: [
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        { provide: ImageService, useValue: imageService },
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

  it('should call getCroppedImageDataURLs when the context type is defining', async () => {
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

    jest.spyOn(imageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['data-url']));

    createComponent();

    symbolPointsFacade.activeContext.set(context);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
      [{ width: 100, height: 100, x: 0, y: 0 }],
      'url-to-source-png',
      0
    );
    expect(component.imgDataURL).toBe('data-url');
  });

  it('should call set on activeContext with type none when cancel is called', () => {
    createComponent();

    jest.spyOn(symbolPointsFacade.activeContext, 'set');

    component.cancel();

    expect(symbolPointsFacade.activeContext.set).toHaveBeenCalledWith({ type: SymbolPointContextType.none });
  });
});
