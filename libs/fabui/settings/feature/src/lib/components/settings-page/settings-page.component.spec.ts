import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';

import { SettingsPageComponent } from './settings-page.component';

describe('SettingsPageComponent', () => {
  let fixture: ComponentFixture<SettingsPageComponent>;
  let component: SettingsPageComponent;

  beforeEach(async () => {
    TestBed.overrideComponent(SettingsPageComponent, {
      set: {
        providers: [
          {
            provide: TRANSLOCO_SCOPE,
            useValue: {
              scope: 'settings',
              loader: {
                en: () => Promise.resolve({ page: { title: 'Settings' } }),
              },
            },
            multi: true,
          },
        ],
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        SettingsPageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create when initialized', () => {
    expect(component).toBeTruthy();
  });

  it('should render settings page text when displayed', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('Settings');
  });
});
