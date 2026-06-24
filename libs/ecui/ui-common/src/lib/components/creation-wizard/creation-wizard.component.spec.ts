import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import { Router } from '@angular/router';
import { TestHelper } from '../../test-helper';

import { KeyboardEventKey } from '../common/keyboard';
import { CreationWizardComponent } from './creation-wizard.component';

describe('CreationWizardComponent', () => {
  let component: CreationWizardComponent;
  let fixture: ComponentFixture<CreationWizardComponent>;
  let router: Router;
  let navigateSpy: jest.SpyInstance;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        CreationWizardComponent,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [provideRouter([]),
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(CreationWizardComponent);
    component = fixture.componentInstance;
    component.callerUrl = 'dummy-caller-url';
    component.returnUrl = 'dummy-return-url';
    router = TestBed.inject(Router);
    jest.spyOn(router, 'url', 'get').mockReturnValue(component.callerUrl as any);
    navigateSpy = jest.spyOn(router, 'navigate');
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it("should create", () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });

    it('should have required UI items', () => {
      const helper = new TestHelper(fixture.debugElement);

      // Must have these
      expect(helper.mustHaveIds(["close-button", "esc-text"])) .toEqual([]);
    });
  });

  describe('onKeyUp', () => {
    it("should navigate to returnUrl when Escape is pressed and url matches callerUrl", () => {
      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);

      expect(navigateSpy).toHaveBeenCalledWith([component.returnUrl]);
      expect(navigateSpy).toHaveBeenCalledTimes(1);
    });

    it("should not navigate when Escape is pressed and url does not match callerUrl", () => {
      jest.spyOn(router, 'url', 'get').mockReturnValue('/some-other-url' as any);

      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);

      expect(navigateSpy).not.toHaveBeenCalled();
    });

    it("should not navigate when a non-Escape key is pressed", () => {
      component.onKeyUp({ key: KeyboardEventKey.F1 } as KeyboardEvent);

      expect(navigateSpy).not.toHaveBeenCalled();
    });
  });

  describe('onTabKeyEscape', () => {
    it("should navigate to returnUrl when Enter is pressed and url matches callerUrl", () => {
      component.onTabKeyEscape({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(navigateSpy).toHaveBeenCalledWith([component.returnUrl]);
      expect(navigateSpy).toHaveBeenCalledTimes(1);
    });

    it("should navigate to returnUrl when Space is pressed and url matches callerUrl", () => {
      component.onTabKeyEscape({ key: KeyboardEventKey.Space } as KeyboardEvent);

      expect(navigateSpy).toHaveBeenCalledWith([component.returnUrl]);
      expect(navigateSpy).toHaveBeenCalledTimes(1);
    });

    it("should not navigate when Enter is pressed and url does not match callerUrl", () => {
      jest.spyOn(router, 'url', 'get').mockReturnValue('/some-other-url' as any);

      component.onTabKeyEscape({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(navigateSpy).not.toHaveBeenCalled();
    });

    it("should not navigate when a non-Enter/Space key is pressed", () => {
      component.onTabKeyEscape({ key: KeyboardEventKey.F1 } as KeyboardEvent);

      expect(navigateSpy).not.toHaveBeenCalled();
    });
  });

  describe('cancel', () => {
    it("should navigate to returnUrl when router url matches callerUrl", () => {
      const calledUrl = `/libraries/costs/create`;
      const returnedUrl = `/libraries`;
      component.callerUrl = calledUrl;
      component.returnUrl = returnedUrl;
      fixture.detectChanges();
      jest.spyOn(router, 'url', 'get').mockReturnValue(calledUrl as any);

      component.cancel();

      expect(navigateSpy).toHaveBeenCalledWith([returnedUrl]);
      expect(navigateSpy).toHaveBeenCalledTimes(1);
    });

    it("should not navigate when router url does not match callerUrl", () => {
      const calledUrl = `/libraries/costs/create`;
      component.callerUrl = calledUrl;
      component.returnUrl = `/libraries`;
      fixture.detectChanges();
      jest.spyOn(router, 'url', 'get').mockReturnValue('/some-other-url' as any);

      component.cancel();

      expect(navigateSpy).not.toHaveBeenCalled();
    });
  });

});
