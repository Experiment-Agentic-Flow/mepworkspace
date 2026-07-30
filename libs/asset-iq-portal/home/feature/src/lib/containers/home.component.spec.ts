import { CUSTOM_ELEMENTS_SCHEMA, ElementRef } from '@angular/core';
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

  const mockFeatureLockedModalHost = (modalId: string | null) => {
    (component as any).featureLockedModal = {
      nativeElement: {
        getAttribute: (name: string) => (name === 'modal-id' ? modalId : null),
      },
    } as ElementRef<HTMLElement>;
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

  it('should open and close the feature locked modal via modal-id', () => {
    const dialog = document.createElement('dialog');
    dialog.id = component.featureLockedModalId;
    dialog.showModal = jest.fn();
    dialog.close = jest.fn();
    document.body.appendChild(dialog);
    mockFeatureLockedModalHost(component.featureLockedModalId);

    component.onManageCatalogsClick();
    expect(dialog.showModal).toHaveBeenCalled();

    component.closeFeatureLockedModal();
    expect(dialog.close).toHaveBeenCalled();

    dialog.remove();
  });

  it('should fall back to featureLockedModalId when ViewChild host is missing', () => {
    const dialog = document.createElement('dialog');
    dialog.id = component.featureLockedModalId;
    dialog.showModal = jest.fn();
    document.body.appendChild(dialog);
    (component as any).featureLockedModal = undefined;

    component.onManageCatalogsClick();
    expect(dialog.showModal).toHaveBeenCalled();

    dialog.remove();
  });

  it('should no-op when the feature locked dialog is missing', () => {
    mockFeatureLockedModalHost(component.featureLockedModalId);

    expect(() => component.onManageCatalogsClick()).not.toThrow();
    expect(() => component.closeFeatureLockedModal()).not.toThrow();
  });

  it('should set overview date on init', () => {
    expect(component.overviewDate).toBeTruthy();
  });
});
