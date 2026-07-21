import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { AutoCountEnableAiComponent } from './autocount-enable-ai.component';

describe('AutoCountEnableAiComponent', () => {
  let component: AutoCountEnableAiComponent;
  let fixture: ComponentFixture<AutoCountEnableAiComponent>;
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    jest.resetAllMocks();
    autocountFacade = MockService(AutocountFacade, {
      autocountAiEnabled: signal(false),
      autocountAiToggleSetting: signal(false),
    });

    await TestBed.configureTestingModule({
      imports: [
        AutoCountEnableAiComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: AutocountFacade, useValue: autocountFacade }],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutoCountEnableAiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should toggle the AI AutoCount setting when toggleSetting is called', () => {
    const autocountAiToggleSetting = signal(false);
    Object.assign(autocountFacade, { autocountAiToggleSetting });
    createComponent();

    component.toggleSetting();

    expect(autocountAiToggleSetting()).toBe(true);
  });

  it('should open the information panel when the information button is clicked', () => {
    createComponent();

    fixture.debugElement.query(By.css('[data-test-id="autocount-enable-ai-info-icon"]')).nativeElement.click();

    expect(fixture.nativeElement.querySelector('details').open).toBe(true);
  });

  it('should close the information panel when the collapse button is clicked', () => {
    createComponent();
    const detailsElement = fixture.nativeElement.querySelector('details') as HTMLDetailsElement;
    detailsElement.open = true;

    fixture.debugElement.query(By.css('[data-test-id="autocount-enable-ai-collapse-icon"]')).nativeElement.click();

    expect(detailsElement.open).toBe(false);
  });
});
