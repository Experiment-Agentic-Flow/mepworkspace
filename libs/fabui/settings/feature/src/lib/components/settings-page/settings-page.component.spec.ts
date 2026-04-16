import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';

import { SettingsPage } from './settings-page.component';

describe('SettingsPage', () => {
  let fixture: ComponentFixture<SettingsPage>;
  let component: SettingsPage;

  beforeEach(async () => {
    TestBed.overrideComponent(SettingsPage, {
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
        SettingsPage,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsPage);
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
