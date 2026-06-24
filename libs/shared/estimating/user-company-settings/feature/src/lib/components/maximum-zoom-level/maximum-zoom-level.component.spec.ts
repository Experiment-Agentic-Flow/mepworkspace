import { WritableSignal, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { CanvasSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { MaximumZoomLevelComponent } from './maximum-zoom-level.component';

describe('MaximumZoomLevelComponent', () => {
  let component: MaximumZoomLevelComponent;
  let fixture: ComponentFixture<MaximumZoomLevelComponent>;
  let sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade;
  let userSettingsApi: UserSettingsApi;
  let canvasSettingsSignal: WritableSignal<CanvasSettings>;

  beforeEach(async () => {
    jest.resetAllMocks();

    canvasSettingsSignal = signal<CanvasSettings>({} as CanvasSettings);

    sharedUserCompanySettingsFacade = MockService(SharedUserCompanySettingsFacade, {
      canvasSettings: canvasSettingsSignal,
    });

    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MaximumZoomLevelComponent,
      ],
      providers: [
        { provide: SharedUserCompanySettingsFacade, useValue: sharedUserCompanySettingsFacade },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(MaximumZoomLevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  const getZoomLabel = () => fixture.nativeElement.querySelector('.label-font') as HTMLElement;

  it('should create when component is initialized', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  it('should use default zoom level when facade does not provide maxZoomLevel', () => {
    createComponent();

    expect(getZoomLabel().textContent?.trim()).toBe('500%');
  });

  it('should update displayed zoom level when facade canvas settings change', () => {
    createComponent();

    canvasSettingsSignal.set({ maxZoomLevel: 8 } as CanvasSettings);
    fixture.detectChanges();

    expect(getZoomLabel().textContent?.trim()).toBe('800%');
  });

  it('should update user settings when zoom changes after debounce period', fakeAsync(() => {
    createComponent();

    component.onZoomChanged('7');

    tick(499);
    expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();

    tick(1);
    expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('canvasSettings.maxZoomLevel', 7, {
      success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
      error: 'settings.canvasSettings.updateUserAppSettingsError',
    });
  }));
});
