import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { PreviousVersionsComponent } from './previous-versions.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { TranslocoTestingModule } from '@jsverse/transloco';

const makeModel = (overrides: Partial<Model3D> = {}): Model3D => ({
  id: 'model-1',
  estimateId: 'estimate-1',
  customerId: 'customer-1',
  status: '0',
  groupingDefinition: [],
  selectedItemTypes: [],
  activeProperties: [],
  activeVersion: {
    connectVersionId: 'cv-1',
    connectFileId: 'cf-1',
    name: 'Active Model',
    versionNumber: 3,
    isModelConverted: true,
    uploadedAt: '2024-01-01',
    thumbnailPath: '',
  },
  versions: [],
  newestAvailableVersion: null,
  ...overrides,
});

describe('PreviousVersionsComponent', () => {
  let fixture: ComponentFixture<PreviousVersionsComponent>;
  let component: PreviousVersionsComponent;
  let componentRef: ComponentRef<PreviousVersionsComponent>;
  let modelsFacade: ModelsFacade;

  function createComponent(models: Model3D[], activeModelId = 'model-1') {
    modelsFacade.models$ = of(models);

    fixture = TestBed.createComponent(PreviousVersionsComponent);
    componentRef = fixture.componentRef;
    component = fixture.componentInstance;
    componentRef.setInput('activeModelId', activeModelId);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade, {
      models$: of([]),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      declarations: [PreviousVersionsComponent],
      providers: [
        { provide: ModelsFacade, useFactory: () => modelsFacade },
        provideZoneChangeDetection(),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent([]);
    expect(component).toBeTruthy();
  });

  describe('currentModel', () => {
    it('should return the model matching activeModelId', () => {
      const model = makeModel({ id: 'model-1' });
      createComponent([model], 'model-1');

      expect(component.currentModel()).toBe(model);
    });

    it('should return undefined when no model matches activeModelId', () => {
      const model = makeModel({ id: 'model-1' });
      createComponent([model], 'non-existent');

      expect(component.currentModel()).toBeUndefined();
    });

    it('should return undefined when models list is empty', () => {
      createComponent([], 'model-1');

      expect(component.currentModel()).toBeUndefined();
    });
  });

  describe('previousVersions', () => {
    it('should return empty array when model has no versions', () => {
      const model = makeModel({ versions: [] });
      createComponent([model], 'model-1');

      expect(component.previousVersions()).toEqual([]);
    });

    it('should map versions with modelId and estimateId from the current model', () => {
      const model = makeModel({
        id: 'model-1',
        estimateId: 'estimate-1',
        versions: [
          { connectVersionId: 'cv-1', connectFileId: 'cf-1', name: 'v1', versionNumber: 1, isModelConverted: true, uploadedAt: '2024-01-01' },
        ],
      });
      createComponent([model], 'model-1');

      const versions = component.previousVersions();
      expect(versions[0].modelId).toBe('model-1');
      expect(versions[0].estimateId).toBe('estimate-1');
    });

    it('should sort versions in descending order by versionNumber', () => {
      const model = makeModel({
        versions: [
          { connectVersionId: 'cv-1', connectFileId: 'cf-1', name: 'v1', versionNumber: 1, isModelConverted: true, uploadedAt: '2024-01-01' },
          { connectVersionId: 'cv-3', connectFileId: 'cf-3', name: 'v3', versionNumber: 3, isModelConverted: true, uploadedAt: '2024-03-01' },
          { connectVersionId: 'cv-2', connectFileId: 'cf-2', name: 'v2', versionNumber: 2, isModelConverted: true, uploadedAt: '2024-02-01' },
        ],
      });
      createComponent([model], 'model-1');

      const versionNumbers = component.previousVersions().map((v) => v.versionNumber);
      expect(versionNumbers).toEqual([3, 2, 1]);
    });

    it('should preserve all version fields alongside the mapped modelId and estimateId', () => {
      const version = { connectVersionId: 'cv-1', connectFileId: 'cf-1', name: 'My Model', versionNumber: 2, isModelConverted: false, uploadedAt: '2024-06-01' };
      const model = makeModel({ versions: [version] });
      createComponent([model], 'model-1');

      const result = component.previousVersions()[0];
      expect(result.name).toBe('My Model');
      expect(result.versionNumber).toBe(2);
      expect(result.uploadedAt).toBe('2024-06-01');
      expect(result.isModelConverted).toBe(false);
    });
  });
});
