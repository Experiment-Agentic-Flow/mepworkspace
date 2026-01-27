import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ToggleButtonComponent } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ColorPickerDirective } from 'ngx-color-picker';
import { OverlaySettingsService } from '../../services/overlay-settings.service';
import { OverlaySettingsComponent } from './overlay-settings.component';

describe('OverlaySettingsComponent', () => {
  let component: OverlaySettingsComponent;
  let fixture: ComponentFixture<OverlaySettingsComponent>;
  let overlaySettingsService: OverlaySettingsService;

  beforeEach(async () => {
    overlaySettingsService = MockService(OverlaySettingsService);
    TestBed.overrideProvider(OverlaySettingsService, { useFactory: () => overlaySettingsService }); // Required when overiding providers at component level.
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [
        OverlaySettingsComponent,
        MockComponent(ToggleButtonComponent),
        MockDirective(ColorPickerDirective),
      ],
      providers: [{ provide: OverlaySettingsService, useFactory: () => overlaySettingsService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OverlaySettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onToggleImage', () => {
    describe('hide/show active image', () => {
      it('should hide the active image and set the activeImageToggle if there is not a reset in progress and the toggle for the active image is switched on', () => {
        const overlaySettingsService = TestBed.inject(OverlaySettingsService);
        jest.spyOn(overlaySettingsService, 'hideImage').mockReturnValue();
        component.resetInProgress = false;
        const isOverlayImage = 0;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: true, component: 'active' }, isOverlayImage);

        expect(component.activeImageToggle).toEqual('active');
        expect(component.overlayImageToggle).toBeNull();
        expect(overlaySettingsService.hideImage).toHaveBeenCalledWith(false);
      });

      it('should show the active image and set the activeImageToggle if there is not a reset in progress and the toggle for the active image is switched off', () => {
        const overlaySettingsService = TestBed.inject(OverlaySettingsService);
        jest.spyOn(overlaySettingsService, 'showImage').mockReturnValue();
        component.resetInProgress = false;
        const isOverlayImage = 0;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: false, component: 'active' }, isOverlayImage);

        expect(component.activeImageToggle).toEqual('active');
        expect(component.overlayImageToggle).toBeNull();
        expect(overlaySettingsService.showImage).toHaveBeenCalledWith(false, 1);
      });

      it('should not call show or hide or set the activeImageToggle if a reset in progress', () => {
        const overlaySettingsService = TestBed.inject(OverlaySettingsService);
        jest.spyOn(overlaySettingsService, 'showImage').mockReturnValue();
        component.resetInProgress = true;
        const isOverlayImage = 0;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: false, component: 'active' }, isOverlayImage);

        expect(component.activeImageToggle).toBeNull();
        expect(component.overlayImageToggle).toBeNull();
        expect(overlaySettingsService.showImage).not.toHaveBeenCalled();
      });
    });

    describe('hide/show overlay image', () => {
      it('should hide the overlay image and set the overlayImageToggle if there is not a reset in progress and the toggle for the overlay image is switched on', () => {
        const overlaySettingsService = TestBed.inject(OverlaySettingsService);
        jest.spyOn(overlaySettingsService, 'hideImage').mockReturnValue();
        component.resetInProgress = false;
        const isOverlayImage = 1;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: true, component: 'overlay' }, isOverlayImage);

        expect(component.overlayImageToggle).toEqual('overlay');
        expect(component.activeImageToggle).toBeNull();
        expect(overlaySettingsService.hideImage).toHaveBeenCalledWith(true);
      });

      it('should show the overlay image and set the overlayImageToggle if there is not a reset in progress and the toggle for the overlay image is switched off', () => {
        const overlaySettingsService = TestBed.inject(OverlaySettingsService);
        jest.spyOn(overlaySettingsService, 'showImage').mockReturnValue();
        component.resetInProgress = false;
        const isOverlayImage = 1;
        const opacity = component.transparencyToOpacity(component.entries[isOverlayImage].transparency);
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: false, component: 'overlay' }, isOverlayImage);

        expect(component.overlayImageToggle).toEqual('overlay');
        expect(component.activeImageToggle).toBeNull();
        expect(overlaySettingsService.showImage).toHaveBeenCalledWith(true, opacity);
      });

      it('should not call show or hide or set the overlayImageToggle if a reset in progress', () => {
        const overlaySettingsService = TestBed.inject(OverlaySettingsService);
        jest.spyOn(overlaySettingsService, 'showImage').mockReturnValue();
        component.resetInProgress = true;
        const isOverlayImage = 1;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: false, component: 'active' }, isOverlayImage);

        expect(component.activeImageToggle).toBeNull();
        expect(component.overlayImageToggle).toBeNull();
        expect(overlaySettingsService.showImage).not.toHaveBeenCalled();
      });
    });

    describe('reset in progress', () => {
      it('should switch the toggles to off ', () => {
        component.activeImageToggle = { option() {} };
        component.overlayImageToggle = { option() {} };

        jest.spyOn(component.activeImageToggle, 'option');
        jest.spyOn(component.overlayImageToggle, 'option');

        component.resetSettings();

        expect(component.overlayImageToggle.option).toHaveBeenCalledWith('value', false);
        expect(component.activeImageToggle.option).toHaveBeenCalledWith('value', false);
      });
    });
  });

  describe('resetSettings', () => {
    it('should set', () => {
      const overlaySettingsService = TestBed.inject(OverlaySettingsService);
      jest.spyOn(overlaySettingsService, 'hideImage').mockReturnValue();
      component.resetInProgress = false;
      const isOverlayImage = 0;
      component.activeImageToggle = null;
      component.overlayImageToggle = null;

      component.onToggleImage({ value: true, component: 'active' }, isOverlayImage);

      expect(component.activeImageToggle).toEqual('active');
      expect(component.overlayImageToggle).toBeNull();
      expect(overlaySettingsService.hideImage).toHaveBeenCalledWith(false);
    });
  });

  describe('set transparency and color to overlay image', () => {
    it('should set the transparency', () => {
      const event1 = { target: { value: 33 } };
      const event2 = { target: { value: '44' } };
      component.ngOnChanges({});

      component.onTransparencyChange(event1, 0);
      expect(component.entries[0].transparency).toEqual(33);

      component.onTransparencyChange(event2, 1);
      expect(component.entries[1].transparency).toEqual(44);
    });

    it('should set the color', () => {
      component.ngOnChanges({});

      component.onColorPickerChanged('yellow', 0);
      expect(component.entries[0].color).toEqual('yellow');

      component.onColorPickerChanged('green', 1);
      expect(component.entries[1].color).toEqual('green');
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on the unsubscribe subject', () => {
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});
