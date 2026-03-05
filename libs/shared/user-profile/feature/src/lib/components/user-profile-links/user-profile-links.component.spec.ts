import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserProfileLinksComponent } from './user-profile-links.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  MY_TRIMBLE_PRODUCTS_URL,
  MY_TRIMBLE_PROFILE_URL,
  TRIMBLE_CONTACT_SUPPORT_URL,
} from '@hcworkspace/shared/user-profile/data-access';
import { UserProfileFeatureConfigService } from '../../config/user-profile-feature.config';

describe('UserProfileLinksComponent', () => {
  let component: UserProfileLinksComponent;
  let fixture: ComponentFixture<UserProfileLinksComponent>;
  let windowOpenSpy: jest.SpyInstance;
  beforeEach(async () => {
    windowOpenSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    await TestBed.configureTestingModule({
      imports: [
        UserProfileLinksComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': {} },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
          preloadLangs: true,
        }),
      ],
      providers: [
        { provide: MY_TRIMBLE_PROFILE_URL, useValue: 'https://test.myprofile.trimble.com' },
        { provide: MY_TRIMBLE_PRODUCTS_URL, useValue: 'https://test.myproducts.trimble.com' },
        { provide: TRIMBLE_CONTACT_SUPPORT_URL, useValue: 'https://test.my.trimble.com/s/contactsupport' },
        {
          provide: UserProfileFeatureConfigService,
          useValue: { networkUrl: () => 'https://test.myproducts.trimble.com' },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserProfileLinksComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open my trimble profile url in a new tab', () => {
    component.myProfile();

    expect(windowOpenSpy).toHaveBeenCalledWith('https://test.myprofile.trimble.com', '_blank');
  });

  it('should open my products url in a new tab', () => {
    component.myProducts();

    expect(windowOpenSpy).toHaveBeenCalledWith('https://test.myproducts.trimble.com', '_blank');
  });

  it('should open the network url in a new tab', () => {
    component.theNetwork();

    expect(windowOpenSpy).toHaveBeenCalledWith('https://test.myproducts.trimble.com', '_blank');
  });
  it('should open the support center url in a new tab', () => {
    component.supportCenter();

    expect(windowOpenSpy).toHaveBeenCalledWith('https://test.my.trimble.com/s/contactsupport', '_blank');
  });
});
