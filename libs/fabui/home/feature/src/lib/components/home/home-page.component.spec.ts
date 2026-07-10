import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';

import { HomePageComponent } from './home-page.component';
import {
  featureScopeFactory,
  featureScopeName,
  featureTranslationImporter,
} from '../../transloco.scope';

const pageTranslations = {
  page: {
    title: 'Welcome to Corsa',
    subtitle: 'Your fabrication management solution',
    description: 'Get started by exploring the navigation menu or selecting a project.',
  },
};

describe('HomePageComponent', () => {
  let fixture: ComponentFixture<HomePageComponent>;
  let component: HomePageComponent;

  beforeEach(async () => {
    jest.resetAllMocks();

    // Override providers AND swap real FabuiLayoutComponent for mock (avoids ResizeObserver in jsdom)
    TestBed.overrideComponent(HomePageComponent, {
      set: {
        imports: [CommonModule, TranslocoModule, MockComponent(FabuiLayoutComponent)],
        providers: [
          {
            provide: TRANSLOCO_SCOPE,
            useValue: {
              scope: 'home',
              loader: { en: () => Promise.resolve(pageTranslations) },
            },
            multi: true,
          },
        ],
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        HomePageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render FabuiLayoutComponent', () => {
    const layout = fixture.debugElement.query(By.css('fabui-layout'));
    expect(layout).toBeTruthy();
  });

  it('should render the page title', () => {
    const title = fixture.debugElement.query(By.css('.header-text--title'));
    expect(title?.nativeElement.textContent.trim()).toBe(pageTranslations.page.title);
  });

  it('should render the page subtitle', () => {
    const subtitle = fixture.debugElement.query(By.css('.header-text--subtitle'));
    expect(subtitle?.nativeElement.textContent.trim()).toBe(pageTranslations.page.subtitle);
  });

  it('should render the page description', () => {
    const description = fixture.debugElement.query(By.css('.pad'));
    expect(description?.nativeElement.textContent.trim()).toBe(pageTranslations.page.description);
  });
});

describe('featureScopeFactory', () => {
  it('should return the home scope name', () => {
    const config = featureScopeFactory();
    expect(config.scope).toBe(featureScopeName);
  });

  it('should return a loader configuration', () => {
    const config = featureScopeFactory();
    expect(config.loader).toBeDefined();
  });
});

describe('featureTranslationImporter', () => {
  it('should load the en-US translation file', async () => {
    const result = await featureTranslationImporter('en-US', 'i18n');
    expect(result).toBeDefined();
  });
});
