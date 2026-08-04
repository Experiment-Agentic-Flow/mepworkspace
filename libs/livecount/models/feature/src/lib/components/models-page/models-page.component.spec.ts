import { ScrollingModule } from '@angular/cdk/scrolling';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, Subject } from 'rxjs';
import { ManageModelsComponent } from '../manage-models/manage-models.component';
import { ModelsPageCardComponent } from './card/models-page-card.component';
import { ModelsPageToolbarComponent } from './toolbar/models-page-toolbar.component';
import { ModelsPageComponent } from './models-page.component';

const makeModel = (id: string, uploadedAt: string): Model3D => ({
  id,
  estimateId: 'estimate-1',
  customerId: 'customer-1',
  status: '0',
  groupingDefinition: [],
  selectedItemTypes: [],
  activeProperties: [],
  activeVersion: {
    connectVersionId: `cv-${id}`,
    connectFileId: `cf-${id}`,
    name: `Model ${id}`,
    versionText: 'v1',
    versionNumber: 1,
    isModelConverted: true,
    uploadedAt,
    thumbnailPath: '',
  },
  versions: [],
  newestAvailableVersion: null,
});

describe('ModelsPageComponent', () => {
  let fixture: ComponentFixture<ModelsPageComponent>;
  let component: ModelsPageComponent;
  let modelsSubject: BehaviorSubject<Model3D[]>;
  let takeoffAddedSubject: Subject<boolean | undefined>;
  let isOperationInProgress: ReturnType<typeof signal<boolean>>;
  let modelsFacade: jest.Mocked<ModelsFacade>;
  let toastService: jest.Mocked<MepToastService>;

  beforeEach(async () => {
    jest.resetAllMocks();
    modelsSubject = new BehaviorSubject<Model3D[]>([]);
    takeoffAddedSubject = new Subject<boolean | undefined>();
    isOperationInProgress = signal(false);

    modelsFacade = {
      models$: modelsSubject.asObservable(),
      isModelsOperationInProgress: isOperationInProgress,
      model3DTakeoffItemsAdded$: takeoffAddedSubject.asObservable(),
      resetModel3DTakeoffItemsAdded: jest.fn(),
      selectedModel: jest.fn(),
    } as unknown as jest.Mocked<ModelsFacade>;

    toastService = MockService(MepToastService) as jest.Mocked<MepToastService>;
    toastService.success = jest.fn();
    toastService.error = jest.fn();

    await TestBed.configureTestingModule({
      imports: [
        ModelsPageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: MepToastService, useValue: toastService },
      ],
    })
      .overrideComponent(ModelsPageComponent, {
        set: {
          imports: [
            ScrollingModule,
            TranslocoDirective,
            MockModule(SharedUserInterfaceMepSpinnerModule),
            MockComponent(ManageModelsComponent),
            MockComponent(ModelsPageCardComponent),
            MockComponent(ModelsPageToolbarComponent),
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ModelsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('sortedModels', () => {
    it('should order models newest first by uploaded date', () => {
      modelsSubject.next([
        makeModel('old', '2024-01-01'),
        makeModel('new', '2024-06-01'),
        makeModel('mid', '2024-03-01'),
      ]);
      fixture.detectChanges();

      expect(component.sortedModels().map((model) => model.id)).toEqual(['new', 'mid', 'old']);
      expect(component.hasModels()).toBe(true);
    });
  });

  describe('isModelsOperationInProgress', () => {
    it('should be false by default', () => {
      expect(component.isModelsOperationInProgress()).toBe(false);
    });

    it('should reflect the facade operation in progress signal', () => {
      isOperationInProgress.set(true);
      fixture.detectChanges();

      expect(component.isModelsOperationInProgress()).toBe(true);
    });
  });

  describe('empty state', () => {
    it('should show the no-models message when there are no models', () => {
      modelsSubject.next([]);
      fixture.detectChanges();

      expect(component.hasModels()).toBe(false);
      expect(fixture.debugElement.query(By.css('[data-test-id="no-models"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-test-id="models-viewport"]'))).toBeNull();
    });

    it('should render the models viewport when models exist', () => {
      modelsSubject.next([makeModel('a', '2024-01-01')]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-test-id="models-viewport"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-test-id="no-models"]'))).toBeNull();
    });
  });

  describe('add model modal', () => {
    it('should open the modal when onAddModel is called', () => {
      component.onAddModel();
      fixture.detectChanges();

      expect(component.isManageModalVisible()).toBe(true);
      expect(fixture.debugElement.query(By.css('mep-manage-models'))).toBeTruthy();
    });

    it('should close the modal', () => {
      component.onAddModel();
      fixture.detectChanges();

      component.onManageModelClose();
      fixture.detectChanges();

      expect(component.isManageModalVisible()).toBe(false);
      expect(fixture.debugElement.query(By.css('mep-manage-models'))).toBeNull();
    });
  });

  describe('selection', () => {
    it('should toggle a model id in the selection set', () => {
      component.onSelectionChange('model-1');
      expect(component.isSelected('model-1')).toBe(true);

      component.onSelectionChange('model-1');
      expect(component.isSelected('model-1')).toBe(false);
    });

    it('should track multiple selected ids', () => {
      component.onSelectionChange('a');
      component.onSelectionChange('b');

      expect(component.isSelected('a')).toBe(true);
      expect(component.isSelected('b')).toBe(true);
    });
  });

  describe('takeoff items added toast', () => {
    it('should show a success toast and reset when items are added', () => {
      takeoffAddedSubject.next(true);

      expect(toastService.success).toHaveBeenCalledWith('modelsFeature.newModelList.addModelSuccessMessage');
      expect(modelsFacade.resetModel3DTakeoffItemsAdded).toHaveBeenCalled();
    });

    it('should show an error toast and reset when adding fails', () => {
      takeoffAddedSubject.next(false);

      expect(toastService.error).toHaveBeenCalledWith('modelsFeature.newModelList.addModelFailureMessage');
      expect(modelsFacade.resetModel3DTakeoffItemsAdded).toHaveBeenCalled();
    });

    it('should ignore undefined status', () => {
      takeoffAddedSubject.next(undefined);

      expect(toastService.success).not.toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
      expect(modelsFacade.resetModel3DTakeoffItemsAdded).not.toHaveBeenCalled();
    });
  });
});
