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
    fixture = TestBed.createComponent(CreationWizardComponent);
    component = fixture.componentInstance;
    component.callerUrl = 'dummy-caller-url';
    component.returnUrl = 'dummy-return-url';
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
    it("should call cancel when Escape is pressed", () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
    });

    it("should not call cancel for non-escape keys", () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onKeyUp({ key: KeyboardEventKey.F1 } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onTabKeyEscape', () => {
    it("should call cancel when Enter is pressed", () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onTabKeyEscape({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
    });

    it("should call cancel when Space is pressed", () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onTabKeyEscape({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
    });

    it("should not call cancel for other keys", () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onTabKeyEscape({ key: KeyboardEventKey.F1 } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('cancel', () => {
    it("should navigate to returnUrl when router url matches callerUrl", () => {
      const calledUrl = `/libraries/costs/create`;
      const returnedUrl = `/libraries`;
      component.callerUrl = calledUrl;
      component.returnUrl = returnedUrl;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue(calledUrl as any)

      const spy=jest.spyOn(router , 'navigate');
      component.cancel();
      expect(spy).toHaveBeenCalledWith([returnedUrl] as any);
    });
  });

});
