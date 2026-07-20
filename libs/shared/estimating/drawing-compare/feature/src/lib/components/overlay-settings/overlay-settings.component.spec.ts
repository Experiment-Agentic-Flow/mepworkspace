import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ToggleButtonComponent } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ColorPickerDirective } from 'ngx-color-picker';
import { OverlaySettingsService } from '../../services/overlay-settings.service';
import { OverlaySettingsComponent } from './overlay-settings.component';
import { ColorPickerInputComponent } from '../color-picker-input/color-picker-input.component';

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
        MockComponent(ColorPickerInputComponent),
        MockDirective(ColorPickerDirective),
      ],
      providers: [
        { provide: OverlaySettingsService, useFactory: () => overlaySettingsService },
        provideZoneChangeDetection(),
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

  describe('transparencyToOpacity()', () => {
    it('should return 1 when transparency is 0', () => {
      expect(component.transparencyToOpacity(0)).toBe(1);
    });

    it('should return 0 when transparency is 100', () => {
      expect(component.transparencyToOpacity(100)).toBe(0);
    });

    it('should return 0.75 when transparency is 25', () => {
      expect(component.transparencyToOpacity(25)).toBe(0.75);
    });

    it('should return 1 when transparency is null/undefined (falsy)', () => {
      expect(component.transparencyToOpacity(null)).toBe(1);
      expect(component.transparencyToOpacity(undefined)).toBe(1);
    });

    it('should return 1 when transparency is out of range (negative)', () => {
      expect(component.transparencyToOpacity(-1)).toBe(1);
    });

    it('should return 1 when transparency is out of range (above 100)', () => {
      expect(component.transparencyToOpacity(101)).toBe(1);
    });
  });

  describe('loadEntries()', () => {
    it('should use provided colors and transparencies when all inputs are set', () => {
      component.activeDrawingColor = '#FF0000';
      component.overlayDrawingColor = '#00FF00';
      component.activeDrawingTransparency = 20;
      component.overlayDrawingTransparency = 40;

      component.loadEntries();

      expect(component.entries[0].color).toBe('#FF0000');
      expect(component.entries[1].color).toBe('#00FF00');
      expect(component.entries[0].transparency).toBe(20);
      expect(component.entries[1].transparency).toBe(40);
    });

    it('should fall back to defaults when inputs are undefined', () => {
      component.activeDrawingColor = undefined;
      component.overlayDrawingColor = undefined;
      component.activeDrawingTransparency = undefined;
      component.overlayDrawingTransparency = undefined;

      component.loadEntries();

      expect(component.entries[0].color).toBe(component.activeColorDefault);
      expect(component.entries[1].color).toBe(component.overlayColorDefault);
      expect(component.entries[0].transparency).toBe(component.activeTransparencyDefault);
      expect(component.entries[1].transparency).toBe(component.overlayTransparencyDefault);
    });

    it('should reset isDisabled to false for both entries', () => {
      component.entries[0].isDisabled = true;
      component.entries[1].isDisabled = true;

      component.loadEntries();

      expect(component.entries[0].isDisabled).toBe(false);
      expect(component.entries[1].isDisabled).toBe(false);
    });
  });

  describe('ngOnChanges()', () => {
    it('should call loadEntries on any change', () => {
      jest.spyOn(component, 'loadEntries');

      component.ngOnChanges({});

      expect(component.loadEntries).toHaveBeenCalled();
    });
  });

  describe('onTransparencyChange()', () => {
    it('should call changeImageOpacity on the service with the converted opacity', () => {
      const service = TestBed.inject(OverlaySettingsService);
      jest.spyOn(service, 'changeImageOpacity').mockReturnValue();
      const event = { target: { value: 50 } };

      component.onTransparencyChange(event, 0);

      expect(service.changeImageOpacity).toHaveBeenCalledWith(false, 0.5);
    });

    it('should accept string values and parse them', () => {
      const service = TestBed.inject(OverlaySettingsService);
      jest.spyOn(service, 'changeImageOpacity').mockReturnValue();
      const event = { target: { value: '25' } };

      component.onTransparencyChange(event, 1);

      expect(service.changeImageOpacity).toHaveBeenCalledWith(true, 0.75);
    });

    it('should emit changedOverlaySettings with transparency', () => {
      jest.spyOn(component.changedOverlaySettings, 'emit');
      const event = { target: { value: 30 } };

      component.onTransparencyChange(event, 0);

      expect(component.changedOverlaySettings.emit).toHaveBeenCalledWith({ isOverlayImage: false, transparency: 30 });
    });

    it('should emit changedOverlaySettings for overlay image when index is 1', () => {
      jest.spyOn(component.changedOverlaySettings, 'emit');
      const event = { target: { value: 60 } };

      component.onTransparencyChange(event, 1);

      expect(component.changedOverlaySettings.emit).toHaveBeenCalledWith({ isOverlayImage: true, transparency: 60 });
    });
  });

  describe('onColorPickerChanged()', () => {
    it('should call changeImageColor on the service for the active image', () => {
      const service = TestBed.inject(OverlaySettingsService);
      jest.spyOn(service, 'changeImageColor').mockReturnValue();

      component.onColorPickerChanged('#FF0000', 0);

      expect(service.changeImageColor).toHaveBeenCalledWith(false, '#FF0000');
    });

    it('should call changeImageColor on the service for the overlay image', () => {
      const service = TestBed.inject(OverlaySettingsService);
      jest.spyOn(service, 'changeImageColor').mockReturnValue();

      component.onColorPickerChanged('#0000FF', 1);

      expect(service.changeImageColor).toHaveBeenCalledWith(true, '#0000FF');
    });

    it('should emit changedOverlaySettings with the new color', () => {
      jest.spyOn(component.changedOverlaySettings, 'emit');

      component.onColorPickerChanged('#AABBCC', 0);

      expect(component.changedOverlaySettings.emit).toHaveBeenCalledWith({ isOverlayImage: false, color: '#AABBCC' });
    });
  });

  describe('resetSettings()', () => {
    it('should not throw when both toggles are null', () => {
      component.activeImageToggle = null;
      component.overlayImageToggle = null;

      expect(() => component.resetSettings()).not.toThrow();
    });

    it('should set resetInProgress back to false after resetting', () => {
      component.activeImageToggle = null;
      component.overlayImageToggle = null;

      component.resetSettings();

      expect(component.resetInProgress).toBe(false);
    });
  });
});
