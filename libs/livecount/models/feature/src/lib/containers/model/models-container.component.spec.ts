import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ModelsContainerComponent } from './models-container.component';
import { ModelGridComponent } from '../../components/model-grid/model-grid.component';
import { MockComponent, MockService } from 'ng-mocks';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';

describe('ModelComponent', () => {
  let component: ModelsContainerComponent;
  let fixture: ComponentFixture<ModelsContainerComponent>;
  let modelConversionInProgressSignal: ReturnType<typeof signal<number | undefined>>;

  beforeEach(async () => {
    modelConversionInProgressSignal = signal<number | undefined>(undefined);

    const modelsFacade = MockService(ModelsFacade, {
      createDeleteModelsSignalRConnection: jest.fn(),
      disconnectDeleteModelsSignalR: jest.fn(),
      modelConversionInProgress: modelConversionInProgressSignal,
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
      ],
      declarations: [ModelsContainerComponent, MockComponent(ModelGridComponent)],
      providers: [provideZoneChangeDetection(), { provide: ModelsFacade, useValue: modelsFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call createDeleteModelsSignalRConnection on ngOnInit', () => {
    const modelsFacade = TestBed.inject(ModelsFacade);
    const spy = jest.spyOn(modelsFacade, 'createDeleteModelsSignalRConnection');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should call disconnectDeleteModelsSignalR on ngOnDestroy', () => {
    const modelsFacade = TestBed.inject(ModelsFacade);
    const spy = jest.spyOn(modelsFacade, 'disconnectDeleteModelsSignalR');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  describe('modelConversionInProgress', () => {
    it('should be false when modelConversionProgress is undefined', () => {
      modelConversionInProgressSignal.set(undefined);
      fixture.detectChanges();

      expect(component.modelConversionInProgress()).toBe(false);
    });

    it('should be true when modelConversionProgress has a numeric value', () => {
      modelConversionInProgressSignal.set(50);
      fixture.detectChanges();

      expect(component.modelConversionInProgress()).toBe(true);
    });

    it('should be true when modelConversionProgress is 0', () => {
      modelConversionInProgressSignal.set(0);
      fixture.detectChanges();

      expect(component.modelConversionInProgress()).toBe(true);
    });
  });

  describe('modelConversionProgressText', () => {
    it('should return an empty string when modelConversionProgress is undefined', () => {
      modelConversionInProgressSignal.set(undefined);
      fixture.detectChanges();

      expect(component.modelConversionProgressText()).toBe('');
    });

    it('should return formatted progress text when modelConversionProgress has a value', () => {
      modelConversionInProgressSignal.set(80);
      fixture.detectChanges();

      expect(component.modelConversionProgressText()).toContain('80%');
    });

    it('should return formatted progress text with separator when modelConversionProgress is 0', () => {
      modelConversionInProgressSignal.set(0);
      fixture.detectChanges();

      expect(component.modelConversionProgressText()).toContain('0%');
    });

    it('should return formatted progress text with separator when modelConversionProgress is 100', () => {
      modelConversionInProgressSignal.set(100);
      fixture.detectChanges();

      expect(component.modelConversionProgressText()).toContain('100%');
    });
  });
});
