import { ComponentRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D, ModelVersionConfig } from '@hcworkspace/livecount/models/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { DxSelectBoxModule, DxTooltipModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { ModelsPageCardComponent } from './models-page-card.component';

const makeVersion = (overrides: Partial<ModelVersionConfig> = {}): ModelVersionConfig => ({
  connectVersionId: 'cv-1',
  connectFileId: 'cf-1',
  name: 'Version',
  versionText: 'v1',
  versionNumber: 1,
  isModelConverted: true,
  uploadedAt: '2024-01-01',
  ...overrides,
});

const makeModel = (overrides: Partial<Model3D> = {}): Model3D => ({
  id: 'model-1',
  estimateId: 'estimate-1',
  customerId: 'customer-1',
  status: '1',
  groupingDefinition: [],
  selectedItemTypes: [],
  activeProperties: [],
  activeVersion: {
    connectVersionId: 'cv-active',
    connectFileId: 'cf-active',
    name: 'Active Model',
    versionText: 'v3',
    versionNumber: 3,
    isModelConverted: true,
    uploadedAt: '2024-03-01',
    thumbnailPath: 'thumb.png',
  },
  versions: [],
  newestAvailableVersion: null,
  ...overrides,
});

describe('ModelsPageCardComponent', () => {
  let fixture: ComponentFixture<ModelsPageCardComponent>;
  let component: ModelsPageCardComponent;
  let componentRef: ComponentRef<ModelsPageCardComponent>;
  let modelsFacade: jest.Mocked<ModelsFacade>;
  let router: jest.Mocked<Router>;

  function createComponent(model: Model3D, selected = false) {
    fixture = TestBed.createComponent(ModelsPageCardComponent);
    componentRef = fixture.componentRef;
    component = fixture.componentInstance;
    componentRef.setInput('model', model);
    componentRef.setInput('selected', selected);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    jest.resetAllMocks();
    modelsFacade = MockService(ModelsFacade) as jest.Mocked<ModelsFacade>;
    modelsFacade.selectedModel = jest.fn();
    router = MockService(Router) as jest.Mocked<Router>;
    router.navigate = jest.fn();

    await TestBed.configureTestingModule({
      imports: [
        ModelsPageCardComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        provideTranslocoLocale(),
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: Router, useValue: router },
      ],
    })
      .overrideComponent(ModelsPageCardComponent, {
        remove: { imports: [DxSelectBoxModule, DxTooltipModule] },
        add: { imports: [MockModule(DxSelectBoxModule), MockModule(DxTooltipModule)] },
      })
      .compileComponents();
  });

  it('should create', () => {
    createComponent(makeModel());

    expect(component).toBeTruthy();
  });

  describe('statusBadge', () => {
    it('should return correct badge info for status "0" (none)', () => {
      createComponent(makeModel({ status: '0' }));

      const badge = component.statusBadge();
      expect(badge.cssClass).toBe('model-status-badge--none');
    });

    it('should return correct badge info for status "1" (in-progress)', () => {
      createComponent(makeModel({ status: '1' }));

      const badge = component.statusBadge();
      expect(badge.cssClass).toBe('model-status-badge--in-progress');
    });

    it('should return correct badge info for status "2" (complete)', () => {
      createComponent(makeModel({ status: '2' }));

      const badge = component.statusBadge();
      expect(badge.cssClass).toBe('model-status-badge--complete');
    });

    it('should display the status badge element', () => {
      createComponent(makeModel({ status: '1' }));

      expect(fixture.debugElement.query(By.css('[data-test-id="model-status-badge"]'))).toBeTruthy();
    });

    it('should fall back to the "none" badge for an unknown status', () => {
      createComponent(makeModel({ status: '99' }));

      const badge = component.statusBadge();
      expect(badge.cssClass).toBe('model-status-badge--none');
    });
  });

  describe('previousVersions', () => {
    it('should return an empty array when the model has no versions', () => {
      createComponent(makeModel({ versions: [] }));

      expect(component.previousVersions()).toEqual([]);
      expect(component.hasPreviousVersions()).toBe(false);
    });

    it('should sort versions newest first', () => {
      const model = makeModel({
        versions: [
          makeVersion({ connectVersionId: 'a', versionNumber: 1 }),
          makeVersion({ connectVersionId: 'b', versionNumber: 3 }),
          makeVersion({ connectVersionId: 'c', versionNumber: 2 }),
        ],
      });
      createComponent(model);

      expect(component.previousVersions().map((version) => version.versionNumber)).toEqual([3, 2, 1]);
      expect(component.hasPreviousVersions()).toBe(true);
    });
  });

  describe('allVersions', () => {
    it('should return the active version followed by previous versions newest first', () => {
      const model = makeModel({
        versions: [
          makeVersion({ connectVersionId: 'a', versionNumber: 1 }),
          makeVersion({ connectVersionId: 'b', versionNumber: 2 }),
        ],
      });
      createComponent(model);

      expect(component.allVersions().map((version) => version.connectVersionId)).toEqual(['cv-active', 'b', 'a']);
    });

    it('should mark every version as disabled', () => {
      const model = makeModel({
        versions: [makeVersion({ connectVersionId: 'a', versionNumber: 1 })],
      });
      createComponent(model);

      expect(component.allVersions().every((version) => version.disabled === true)).toBe(true);
    });
  });

  describe('openModel', () => {
    it('should select the model and navigate to quantity takeoff when called directly or via thumbnail click', () => {
      createComponent(makeModel());

      component.openModel();
      fixture.debugElement.query(By.css('[data-test-id="model-thumbnail"]')).nativeElement.click();

      expect(modelsFacade.selectedModel).toHaveBeenCalledTimes(2);
      expect(modelsFacade.selectedModel).toHaveBeenCalledWith('cf-active');
      expect(router.navigate).toHaveBeenCalledTimes(2);
      expect(router.navigate).toHaveBeenCalledWith(['/quantity-takeoff']);
    });
  });

  describe('onCheckboxChange', () => {
    it('should emit the model id', () => {
      createComponent(makeModel());
      const emitSpy = jest.spyOn(component.selectionChange, 'emit');

      component.onCheckboxChange();

      expect(emitSpy).toHaveBeenCalledWith('model-1');
    });

    it('should emit when the checkbox is toggled', () => {
      createComponent(makeModel());
      const emitSpy = jest.spyOn(component.selectionChange, 'emit');

      const checkbox = fixture.debugElement.query(By.css('[data-test-id="model-select-checkbox"]'));
      checkbox.triggerEventHandler('change', {});

      expect(emitSpy).toHaveBeenCalledWith('model-1');
    });
  });

  describe('selected card-container class', () => {
    it('should add the selected class to card-container when selected is true', () => {
      createComponent(makeModel(), true);

      const cardContainer = fixture.debugElement.query(By.css('.card-container')).nativeElement as HTMLElement;
      expect(cardContainer.classList).toContain('selected');
    });

    it('should not have the selected class on card-container when selected is false', () => {
      createComponent(makeModel(), false);

      const cardContainer = fixture.debugElement.query(By.css('.card-container')).nativeElement as HTMLElement;
      expect(cardContainer.classList).not.toContain('selected');
    });
  });

  it('should render the model name and uploaded date', () => {
    createComponent(makeModel());

    const name = fixture.debugElement.query(By.css('[data-test-id="model-name"]')).nativeElement as HTMLElement;
    expect(name.textContent).toContain('Active Model');
    expect(fixture.debugElement.query(By.css('[data-test-id="model-uploaded"]'))).toBeTruthy();
  });

  it('should render the thumbnail image when a thumbnail path is present', () => {
    createComponent(makeModel());

    expect(fixture.debugElement.query(By.css('[data-test-id="model-thumbnail"] img'))).toBeTruthy();
  });

  it('should not render an image when there is no thumbnail path', () => {
    createComponent(makeModel({ activeVersion: { ...makeModel().activeVersion, thumbnailPath: '' } }));

    expect(fixture.debugElement.query(By.css('[data-test-id="model-thumbnail"] img'))).toBeNull();
  });

  it('should render the version select with all versions and the active version selected when previous versions exist', () => {
    createComponent(
      makeModel({
        versions: [makeVersion({ connectVersionId: 'labelled', versionNumber: 2, versionText: 'v2' })],
      })
    );

    const select = fixture.debugElement.query(By.css('[data-test-id="version-dropdown"]'));
    expect(select).toBeTruthy();
    expect(select.componentInstance.value).toBe('cv-active');
    expect(select.componentInstance.dataSource).toEqual(component.allVersions());
    expect(fixture.debugElement.query(By.css('[data-test-id="model-version"]'))).toBeNull();
  });

  it('should render the plain version text and no dropdown when there are no previous versions', () => {
    createComponent(makeModel({ versions: [] }));

    expect(fixture.debugElement.query(By.css('[data-test-id="version-dropdown"]'))).toBeNull();
    const version = fixture.debugElement.query(By.css('[data-test-id="model-version"]')).nativeElement as HTMLElement;
    expect(version.textContent).toContain('v3');
  });

  it('should fall back to the version number in the dropdown label when the active version has no version text', () => {
    createComponent(makeModel());

    expect(component.versionLabel(makeVersion({ versionText: 'v2', versionNumber: 2 }))).toBe('v2');
    expect(component.versionLabel(makeVersion({ versionText: undefined, versionNumber: 5 }))).toBe('v5');
  });

  describe('hasNewVersionAvailable', () => {
    it('should be true when the model has a newest available version', () => {
      createComponent(makeModel({ newestAvailableVersion: { id: 'tc-1', versionId: 'v2', name: 'v2', revision: 2 } }));

      expect(component.hasNewVersionAvailable()).toBe(true);
    });

    it('should be false when the model has no newest available version', () => {
      createComponent(makeModel({ newestAvailableVersion: null }));

      expect(component.hasNewVersionAvailable()).toBe(false);
    });
  });

  describe('version availability icon', () => {
    it('should render the new-version-available icon and not the add-new-version icon when a newer version exists', () => {
      createComponent(makeModel({ newestAvailableVersion: { id: 'tc-1', versionId: 'v2', name: 'v2', revision: 2 } }));

      expect(fixture.debugElement.query(By.css('[data-test-id="new-version-available-icon"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-test-id="add-new-version-icon"]'))).toBeNull();
    });

    it('should render the add-new-version icon and not the new-version-available icon when no newer version exists', () => {
      createComponent(makeModel({ newestAvailableVersion: null }));

      expect(fixture.debugElement.query(By.css('[data-test-id="add-new-version-icon"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-test-id="new-version-available-icon"]'))).toBeNull();
    });
  });
});
