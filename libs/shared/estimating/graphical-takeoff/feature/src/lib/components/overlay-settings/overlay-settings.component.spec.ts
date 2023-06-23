import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { MockModule, MockService, MockComponent } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { Subject, of } from 'rxjs';
import { OverlaySettingsComponent } from './overlay-settings.component';
import { ToggleButtonComponent } from '@hcworkspace/shared/user-interface/toggle-button';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CompareDrawingsComponent } from '../../containers/compare-drawings/compare-drawings.component';
import { StateService } from '../../application-services/state.service';
import { By } from '@angular/platform-browser';

describe('OverlaySettingsComponent', () => {
  let component: OverlaySettingsComponent;
  let fixture: ComponentFixture<OverlaySettingsComponent>;
  let savedOverlaysService;
  let canvasManager: CanvasManager;
  let stateServiceMock: StateService;

  beforeEach(async () => {
    MockModule(ColorPickerModule),
    canvasManager = MockService(CanvasManager);
    savedOverlaysService = {
      notifyOverlayClosed$: new Subject(),
    };

    stateServiceMock = MockService(StateService,{
      featureOverlaySettings$: of(false),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        FormsModule,
        ReactiveFormsModule,
        DxTooltipModule,
        DxTemplateModule,
        DxNumberBoxModule,
        DevextremeTestDoublesModule,
      ],
      declarations: [
        OverlaySettingsComponent,
        MockComponent(ToggleButtonComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: StateService, useFactory: () => stateServiceMock },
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
        const canvasManager = TestBed.inject(CanvasManager);
        spyOn(canvasManager, 'hideImage');
        component.resetInProgress = false;
        const isOverlayImage = 0;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: true, component: 'active' }, isOverlayImage);

        expect(component.activeImageToggle).toEqual('active');
        expect(component.overlayImageToggle).toBeNull();
        expect(canvasManager.hideImage).toHaveBeenCalledWith(false);
      });

      it('should show the active image and set the activeImageToggle if there is not a reset in progress and the toggle for the active image is switched off', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        spyOn(canvasManager, 'showImage');
        component.resetInProgress = false;
        const isOverlayImage = 0;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: false, component: 'active' }, isOverlayImage);

        expect(component.activeImageToggle).toEqual('active');
        expect(component.overlayImageToggle).toBeNull();
        expect(canvasManager.showImage).toHaveBeenCalledWith(false, 1);
      });

      it('should not call show or hide or set the activeImageToggle if a reset in progress', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        spyOn(canvasManager, 'showImage');
        component.resetInProgress = true;
        const isOverlayImage = 0;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: false, component: 'active' }, isOverlayImage);

        expect(component.activeImageToggle).toBeNull();
        expect(component.overlayImageToggle).toBeNull();
        expect(canvasManager.showImage).not.toHaveBeenCalled();
      });
    });

    describe('hide/show overlay image', () => {
      it('should hide the overlay image and set the overlayImageToggle if there is not a reset in progress and the toggle for the overlay image is switched on', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        spyOn(canvasManager, 'hideImage');
        component.resetInProgress = false;
        const isOverlayImage = 1;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: true, component: 'overlay' }, isOverlayImage);

        expect(component.overlayImageToggle).toEqual('overlay');
        expect(component.activeImageToggle).toBeNull();
        expect(canvasManager.hideImage).toHaveBeenCalledWith(true);
      });

      it('should show the overlay image and set the overlayImageToggle if there is not a reset in progress and the toggle for the overlay image is switched off', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        spyOn(canvasManager, 'showImage');
        component.resetInProgress = false;
        const isOverlayImage = 1;
        const opacity = component.transparencyToOpacity(component.entries[isOverlayImage].transparency);        
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: false, component: 'overlay' }, isOverlayImage);

        expect(component.overlayImageToggle).toEqual('overlay');
        expect(component.activeImageToggle).toBeNull();
        expect(canvasManager.showImage).toHaveBeenCalledWith(true, opacity);
      });

      it('should not call show or hide or set the overlayImageToggle if a reset in progress', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        spyOn(canvasManager, 'showImage');
        component.resetInProgress = true;
        const isOverlayImage = 1;
        component.activeImageToggle = null;
        component.overlayImageToggle = null;

        component.onToggleImage({ value: false, component: 'active' }, isOverlayImage);

        expect(component.activeImageToggle).toBeNull();
        expect(component.overlayImageToggle).toBeNull();
        expect(canvasManager.showImage).not.toHaveBeenCalled();
      });
    });

    describe('reset in progress', () => {
      it('should switch the toggles to off ', () => {
        component.activeImageToggle = { option() {} };
        component.overlayImageToggle = { option() {} };

        spyOn(component.activeImageToggle, 'option');
        spyOn(component.overlayImageToggle, 'option');

        component.resetSettings();

        expect(component.overlayImageToggle.option).toHaveBeenCalledWith('value', false);
        expect(component.activeImageToggle.option).toHaveBeenCalledWith('value', false);
      });
    });
  });

  describe('featureOverlaySettings$', () => {
    it('should set the value showColorAndTransparency to the value emitted', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureOverlaySettings$ = of(true);
      
      const fixture = TestBed.createComponent(OverlaySettingsComponent);
      const component = fixture.componentInstance;

      expect(component.showColorAndTransparency).toBe(true);
    });

    it('should show the colour and transparency controls if featureOverlaySettings is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureOverlaySettings$ = of(true);

      const fixture = TestBed.createComponent(OverlaySettingsComponent);
      fixture.detectChanges();
      const colorAndTransparencyContainer = fixture.debugElement.query(By.css('#colorAndTransparencyContainer'));

      expect(colorAndTransparencyContainer).toBeTruthy();
    });

    it('should hide the colour and transparency controls if featureOverlaySettings is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureOverlaySettings$ = of(false);

      const fixture = TestBed.createComponent(OverlaySettingsComponent);
      fixture.detectChanges();
      const colorAndTransparencyContainer = fixture.debugElement.query(By.css('#colorAndTransparencyContainer'));

      expect(colorAndTransparencyContainer).toBeFalsy();
    });
  });

  describe('resetSettings', () => {
    it('should set', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      spyOn(canvasManager, 'hideImage');
      component.resetInProgress = false;
      const isOverlayImage = 0;
      component.activeImageToggle = null;
      component.overlayImageToggle = null;

      component.onToggleImage({ value: true, component: 'active' }, isOverlayImage);

      expect(component.activeImageToggle).toEqual('active');
      expect(component.overlayImageToggle).toBeNull();
      expect(canvasManager.hideImage).toHaveBeenCalledWith(false);
    });
  });


  describe('set transparency and color to overlay image', () => {
    it('should set the transparency', () => {
      const event1 =  { target: { value: 33 } };
      const event2 =  { target: { value: "44" } };
      component.ngOnChanges({});

      component.onTransparencyChange(event1, 0);
      expect(component.entries[0].transparency).toEqual(33);

      component.onTransparencyChange(event2, 1);
      expect(component.entries[1].transparency).toEqual(44);
    });

    it('should set the color', () => {
      component.ngOnChanges({});

      component.onColorPickerChanged("yellow", 0);
      expect(component.entries[0].color).toEqual("yellow");

      component.onColorPickerChanged("green", 1);
      expect(component.entries[1].color).toEqual("green");
    });
  });
});
