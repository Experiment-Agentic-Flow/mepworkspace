import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AssetIQPortalRoutes } from '@hcworkspace/asset-iq-portal/settings/asset-iq-portal-routes';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let router: { navigate: jest.Mock };
  let authenticateApi: { userName$: ReturnType<typeof of> };

  const configureTestingModule = async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { 'home/en-US': {} },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        { provide: Router, useValue: router },
        { provide: AuthenticateApi, useValue: authenticateApi },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  };

  beforeEach(async () => {
    router = { navigate: jest.fn() };
    authenticateApi = { userName$: of('Annika Example') };
    await configureTestingModule();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set the first name from the authenticated user', () => {
    expect(component.firstName).toBe('Annika');
  });

  it('should set an empty first name when the user name is missing', async () => {
    authenticateApi = { userName$: of('') };

    await TestBed.resetTestingModule();
    await configureTestingModule();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.firstName).toBe('');
  });

  it('should navigate to document parsing when Manage Parser is clicked', () => {
    component.onManageParserClick();

    expect(router.navigate).toHaveBeenCalledWith(['/', AssetIQPortalRoutes.DocumentParsing]);
  });

  it('should open and close the feature locked modal when the dialog exists', () => {
    const dialog = document.createElement('dialog');
    dialog.id = component.featureLockedModalId;
    dialog.showModal = jest.fn();
    dialog.close = jest.fn();
    document.body.appendChild(dialog);

    component.onManageCatalogsClick();
    expect(dialog.showModal).toHaveBeenCalled();

    component.closeFeatureLockedModal();
    expect(dialog.close).toHaveBeenCalled();

    dialog.remove();
  });

  it('should no-op when the feature locked dialog is missing', () => {
    expect(() => component.onManageCatalogsClick()).not.toThrow();
    expect(() => component.closeFeatureLockedModal()).not.toThrow();
  });
});
