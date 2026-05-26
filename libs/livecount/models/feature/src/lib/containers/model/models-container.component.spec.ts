import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ModelsContainerComponent } from './models-container.component';
import { ModelGridComponent } from '../../components/model-grid/model-grid.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ModelsFacade, ModelsOrchestratorFacade } from '@hcworkspace/livecount/models/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('ModelComponent', () => {
  let component: ModelsContainerComponent;
  let fixture: ComponentFixture<ModelsContainerComponent>;
  let modelConversionInProgressSignal: ReturnType<typeof signal<number | undefined>>;
  let modelsOrchestratorFacadeMock: { createHubConnection: jest.Mock; disconnectHubConnection: jest.Mock };

  beforeEach(async () => {
    modelConversionInProgressSignal = signal<number | undefined>(undefined);
    modelsOrchestratorFacadeMock = {
      createHubConnection: jest.fn(),
      disconnectHubConnection: jest.fn(),
    };

    const spinnerDirective = MockDirective(SpinnerDirective);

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
      declarations: [ModelsContainerComponent, MockComponent(ModelGridComponent), spinnerDirective],
      providers: [
        provideZoneChangeDetection(),
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: ModelsOrchestratorFacade, useValue: modelsOrchestratorFacadeMock },
      ],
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

  it('should call modelsOrchestratorFacade.createHubConnection on ngOnInit', () => {
    component.ngOnInit();
    expect(modelsOrchestratorFacadeMock.createHubConnection).toHaveBeenCalled();
  });

  it('should call disconnectDeleteModelsSignalR on ngOnDestroy', () => {
    const modelsFacade = TestBed.inject(ModelsFacade);
    const spy = jest.spyOn(modelsFacade, 'disconnectDeleteModelsSignalR');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should call modelsOrchestratorFacade.disconnectHubConnection on ngOnDestroy', () => {
    component.ngOnDestroy();
    expect(modelsOrchestratorFacadeMock.disconnectHubConnection).toHaveBeenCalled();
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
