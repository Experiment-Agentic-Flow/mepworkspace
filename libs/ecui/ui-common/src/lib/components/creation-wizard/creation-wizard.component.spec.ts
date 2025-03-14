import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Router } from '@angular/router';
import { TestHelper } from '../../test-helper';

import { KeyboardEventKey } from '../common/keyboard';
import { CreationWizardComponent } from './creation-wizard.component';

describe('CreationWizardComponent', () => {
  let component: CreationWizardComponent;
  let fixture: ComponentFixture<CreationWizardComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [CreationWizardComponent],
      imports: [FormsModule, RouterTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreationWizardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeDefined();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have these
    helper.mustHaveIds(["close-button", "esc-text"]);
  });

  it("can check onKeyUp", () => {
    const spy = jest.spyOn(component, 'cancel');
      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
  });

  it("can check onKeyUp1", () => {
    const spy = jest.spyOn(component, 'cancel');
      component.onKeyUp({ key: KeyboardEventKey.F1 } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
  });

  it("should be onTabKeyEscape", () => {
    const spy = jest.spyOn(component, 'cancel');
    component.onTabKeyEscape({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

});

it("should be onTabKeyEscape1", () => {

  const spy = jest.spyOn(component, 'cancel');
  component.onTabKeyEscape({ key: KeyboardEventKey.Space } as KeyboardEvent);
  expect(spy).toHaveBeenCalled();

});

it("should be onTabKeyEscape2", () => {
  const spy = jest.spyOn(component, 'cancel');
  component.onTabKeyEscape({ key: KeyboardEventKey.F1 } as KeyboardEvent);
  expect(spy).not.toHaveBeenCalled();
});

it("should be cancel", () => {
  const calledUrl = `/libraries/costs/create`
  const returnedUrl = `/libraries`;
  component.callerUrl = calledUrl;
  component.returnUrl = returnedUrl;
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    jest.spyOnProperty(router, 'url', 'get').mockReturnValue(calledUrl as any)

    const spy=jest.spyOn(router , 'navigate');
    component.cancel();
    expect(spy).toHaveBeenCalledWith([returnedUrl] as any);
});

afterAll(() => {
  TestBed.resetTestingModule();
});
});
