import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  TRIMBLE_CA_NOTICE_URL,
  TRIMBLE_PRIVACY_CHOICES_URL,
  TRIMBLE_PRIVACY_NOTICE_URL,
  TRIMBLE_TERMS_OF_USE_URL,
} from '@hcworkspace/shared/user-profile/data-access';
import { LegalDetailsComponent } from './legal-details.component';

describe('LegalDetailsComponent', () => {
  let component: LegalDetailsComponent;
  let fixture: ComponentFixture<LegalDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LegalDetailsComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': {} },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        { provide: TRIMBLE_PRIVACY_NOTICE_URL, useValue: 'https://test.trimble.com/privacy' },
        { provide: TRIMBLE_TERMS_OF_USE_URL, useValue: 'https://test.trimble.com/terms' },
        { provide: TRIMBLE_CA_NOTICE_URL, useValue: 'https://test.trimble.com/ca-notice' },
        { provide: TRIMBLE_PRIVACY_CHOICES_URL, useValue: 'https://test.trimble.com/privacy-choices' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LegalDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have legalLinks array with correct structure', () => {
    expect(component.legalLinks).toHaveLength(4);
    expect(component.legalLinks).toEqual([
      {
        labelKey: 'legal.privacyNotice',
        url: 'https://test.trimble.com/privacy',
      },
      {
        labelKey: 'legal.termsOfUse',
        url: 'https://test.trimble.com/terms',
      },
      {
        labelKey: 'legal.caNotice',
        url: 'https://test.trimble.com/ca-notice',
      },
      {
        labelKey: 'legal.privacyChoices',
        url: 'https://test.trimble.com/privacy-choices',
        icon: '/assets/shared/images/privacy_icon.svg',
      },
    ]);
  });

  it('should have icon only for privacyChoices legal link', () => {
    const privacyChoicesLink = component.legalLinks.find((link) => link.labelKey === 'legal.privacyChoices');
    const otherLinks = component.legalLinks.filter((link) => link.labelKey !== 'legal.privacyChoices');

    expect(privacyChoicesLink?.icon).toBe('/assets/shared/images/privacy_icon.svg');
    otherLinks.forEach((link) => {
      expect(link.icon).toBeUndefined();
    });
  });

  it('should toggle legal section when clicked', () => {
    expect(component.isLegalExpanded()).toBe(false);

    component.toggleLegal();
    expect(component.isLegalExpanded()).toBe(true);

    component.toggleLegal();
    expect(component.isLegalExpanded()).toBe(false);
  });

  it('should open legal link in new window', () => {
    const windowOpenSpy = jest.spyOn(window, 'open').mockImplementation();
    const testUrl = 'https://www.trimble.com/test';

    component.openLegalLink(testUrl);

    expect(windowOpenSpy).toHaveBeenCalledWith(testUrl, '_blank');
    windowOpenSpy.mockRestore();
  });

  it('should render legal links when expanded', () => {
    component.toggleLegal();
    fixture.detectChanges();

    const legalLinks = fixture.nativeElement.querySelectorAll('[data-test="legal-link"]');
    expect(legalLinks.length).toBe(4);
  });
});
