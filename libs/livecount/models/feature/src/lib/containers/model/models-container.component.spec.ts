import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ModelsContainerComponent } from './models-container.component';
import { ModelGridComponent } from '../../components/model-grid/model-grid.component';
import { ModelsPageComponent } from '../../components/models-page/models-page.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('ModelComponent', () => {
  let component: ModelsContainerComponent;
  let fixture: ComponentFixture<ModelsContainerComponent>;
  let modelConversionInProgressSignal: ReturnType<typeof signal<number | undefined>>;
  let redesignFlagSignal: ReturnType<typeof signal<boolean>>;

  beforeEach(async () => {
    modelConversionInProgressSignal = signal<number | undefined>(undefined);
    redesignFlagSignal = signal<boolean>(false);

    const spinnerDirective = MockDirective(SpinnerDirective);

    const modelsFacade = MockService(ModelsFacade, {
      modelConversionInProgress: modelConversionInProgressSignal,
    });
    const featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => redesignFlagSignal,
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
        MockComponent(ModelsPageComponent),
      ],
      declarations: [ModelsContainerComponent, MockComponent(ModelGridComponent), spinnerDirective],
      providers: [
        provideZoneChangeDetection(),
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('models redesign feature flag', () => {
    it('should render the legacy grid when the flag is disabled', () => {
      redesignFlagSignal.set(false);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('mep-model-grid'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('mep-models-page'))).toBeNull();
    });

    it('should render the redesigned models page when the flag is enabled', () => {
      redesignFlagSignal.set(true);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('mep-models-page'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('mep-model-grid'))).toBeNull();
    });
  });

  describe('modelConversionProgress', () => {
    it('should be false when modelConversionInProgress is undefined', () => {
      modelConversionInProgressSignal.set(undefined);
      fixture.detectChanges();

      expect(component.modelConversionProgress()).toBe(false);
    });

    it('should be true when modelConversionInProgress has a numeric value', () => {
      modelConversionInProgressSignal.set(50);
      fixture.detectChanges();

      expect(component.modelConversionProgress()).toBe(true);
    });

    it('should be true when modelConversionInProgress is 0', () => {
      modelConversionInProgressSignal.set(0);
      fixture.detectChanges();

      expect(component.modelConversionProgress()).toBe(true);
    });
  });

  describe('modelConversionProgressText', () => {
    it('should return an empty string when modelConversionInProgress is undefined', () => {
      modelConversionInProgressSignal.set(undefined);
      fixture.detectChanges();

      expect(component.modelConversionProgressText()).toBe('');
    });

    it('should return formatted progress text when modelConversionInProgress has a value', () => {
      modelConversionInProgressSignal.set(80);
      fixture.detectChanges();

      expect(component.modelConversionProgressText()).toContain('80%');
    });

    it('should return formatted progress text with separator when modelConversionInProgress is 100', () => {
      modelConversionInProgressSignal.set(100);
      fixture.detectChanges();

      expect(component.modelConversionProgressText()).toContain('100%');
    });
  });
});
