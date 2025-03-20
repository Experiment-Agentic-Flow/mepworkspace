import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { AutocountFacade, SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContext,
  AutocountContextType,
  PatternSearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoDirective, TranslocoTestingModule } from '@ngneat/transloco';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { AiSymbolRequestComponent } from './ai-symbol-request.component';

describe('AiSymbolRequestComponent', () => {
  let component: AiSymbolRequestComponent;
  let fixture: ComponentFixture<AiSymbolRequestComponent>;
  let autocountFacade: AutocountFacade;
  let autocountImageService: AutocountImageService;
  let drawingsApi: DrawingsApi;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade, {
      activeContext: signal({
        type: AutocountContextType.None,
      } as AutocountContext),
    });
    spyOnAllFunctions(autocountFacade);

    autocountImageService = MockService(AutocountImageService, {
      getCroppedImageDataURLs: jest.fn().mockResolvedValue(['image-data-url.png']),
    });

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing: signal<Drawing>({
        pngPath: 'test.png',
        rotation: 0,
      } as Drawing),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockDirective(TranslocoDirective),
        MockModule(SharedAutocountDataAccessModule),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: AutocountImageService, useValue: autocountImageService },
        { provide: DrawingsApi, useValue: drawingsApi },
      ],
    })
      .overrideComponent(AiSymbolRequestComponent, { set: { imports: [], schemas: [CUSTOM_ELEMENTS_SCHEMA] } })
      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AiSymbolRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('effect', () => {
    it('should not set the imgDataURL when the activeContext is not DefiningAISymbolRequest', () => {
      const component = createComponent();

      expect(component.imgDataURL).toBeUndefined();
      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    });

    it('should set the imgDataURL when the activeContext is DefiningAISymbolRequest', async () => {
      const area: PatternSearchArea = {
        patternHeight: 100,
        patternWidth: 100,
        patternX: 0,
        patternY: 0,
      };
      autocountFacade.activeContext = signal({
        type: AutocountContextType.DefiningAISymbolRequest,
        area,
      } as AutocountContext);

      const component = createComponent();

      await fixture.whenStable();

      expect(component.imgDataURL).toEqual('image-data-url.png');
      expect(autocountImageService.getCroppedImageDataURLs).toHaveBeenCalledExactlyOnceWith([area], 'test.png', 0, 0);
    });
  });

  describe('cancel', () => {
    it('should reset the imgDataURL', () => {
      const component = createComponent();

      component.cancel();

      expect(component.imgDataURL).toBeUndefined();
      expect(autocountFacade.closeContext).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe('submit', () => {
    it('should reset the imgDataURL', () => {
      const component = createComponent();

      component.submit();

      expect(component.imgDataURL).toBeUndefined();
      expect(autocountFacade.closeContext).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
