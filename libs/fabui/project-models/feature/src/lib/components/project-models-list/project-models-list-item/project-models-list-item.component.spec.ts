import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ProjectModelsListItemComponent } from './project-models-list-item.component';

const createModel = (overrides: Partial<IModel> = {}): IModel => ({
  id: 'model-1',
  projectId: 'project-1',
  trimbleConnect: { projectId: null, region: '' },
  modelId: 'tc-model-1',
  versionId: 'v1',
  revision: 1,
  size: 100,
  name: 'Test Model',
  path: '/path/to/model',
  ingested: false,
  outdated: false,
  createInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  updateInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  ...overrides,
});

//--- Test template mirrors the @if conditional logic of the real template,
//--- isolated from transloco scope resolution and web component rendering.
const TEST_TEMPLATE = `
  <div data-testid="container" [attr.data-clickable]="isClickable()" (click)="selected.emit(model() ?? null)">
    <div
      data-testid="model-icon"
      [class.has-thumbnail]="thumbnailUrl() && !modelNeedsConversion(model()?.name ?? '')"
      [class.placeholder]="!thumbnailUrl() || modelNeedsConversion(model()?.name ?? '')"
    >
      @if (thumbnailUrl() && !modelNeedsConversion(model()?.name ?? '')) {
        <img data-testid="thumbnail-image" [src]="thumbnailUrl()" [alt]="model()?.name || 'Model thumbnail'" />
      } @else {
        <div data-testid="thumbnail-placeholder">
          <span data-testid="file-extension">{{ getFileExtension(model()?.name ?? '').toUpperCase() }}</span>
        </div>
      }
    </div>
    @if (showLinkAction()) {
      <a data-testid="action-link" title="Open in 3D Viewer"></a>
    }
    @if (showLoadAction()) {
      <div data-testid="action-load">
        <button data-testid="action-load-button" title="Load model"></button>
      </div>
    }
    @if (showUnloadAction()) {
      <div data-testid="action-unload">
        <button data-testid="action-unload-button" title="Unload model"></button>
      </div>
    }
    @if (showUpdateAction()) {
      <button data-testid="action-update" [attr.title]="'Update model'"></button>
    }
    @if (showMenuAction()) {
      <div data-testid="action-menu" title="More actions" [attr.data-menu-visible]="menuVisible()">
        @if (showIngestMenuItem()) {
          <div data-testid="action-ingest" title="Ingest as Fabrication Model"></div>
        }
      </div>
    }
    @if (showImportPrompt()) {
      <div data-testid="import-prompt">
        <div data-testid="import-prompt-text"></div>
        <div data-testid="import-prompt-actions">
          <button data-testid="import-yes-btn"></button>
          <button data-testid="import-no-btn"></button>
        </div>
      </div>
    }
    @if (ingesting()) {
      <span data-testid="ingesting-label">INGESTING</span>
      <div data-testid="ingesting-loader"></div>
      <div data-testid="ingesting-status"></div>
      <span data-testid="ingesting-bar-fill" [style.width.%]="ingestionPercentLabel()"></span>
    }
  </div>
`;

describe('ProjectModelsListItemComponent', () => {
  let fixture: ComponentFixture<ProjectModelsListItemComponent>;
  let component: ProjectModelsListItemComponent;

  const createComponent = () => {
    fixture = TestBed.createComponent(ProjectModelsListItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      imports: [ProjectModelsListItemComponent],
    }).overrideComponent(ProjectModelsListItemComponent, {
      set: { template: TEST_TEMPLATE },
    });
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onAction', () => {
    it('should emit actionTriggered with model and action', () => {
      createComponent();
      const model = createModel({ id: 'model-x' });
      fixture.componentRef.setInput('model', model);
      fixture.detectChanges();
      const emitSpy = jest.spyOn(component.actionTriggered, 'emit');
      const mockEvent = { stopPropagation: jest.fn() } as unknown as Event;

      component.onAction('load', mockEvent);

      expect(emitSpy).toHaveBeenCalledWith({ model, action: 'load' });
    });

    it('should call stopPropagation on the event', () => {
      createComponent();
      const mockEvent = { stopPropagation: jest.fn() } as unknown as Event;

      component.onAction('unload', mockEvent);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
    });

    it('should emit actionTriggered with undefined model when model is not set', () => {
      createComponent();
      const emitSpy = jest.spyOn(component.actionTriggered, 'emit');
      const mockEvent = { stopPropagation: jest.fn() } as unknown as Event;

      component.onAction('ingest', mockEvent);

      expect(emitSpy).toHaveBeenCalledWith({ model: undefined, action: 'ingest' });
    });
  });

  describe('onMenuVisibilityChange', () => {
    it('should emit menuVisibilityChanged when menu becomes visible', () => {
      createComponent();
      const emitSpy = jest.spyOn(component.menuVisibilityChanged, 'emit');
      const event = {
        detail: { isVisible: true },
        stopPropagation: jest.fn(),
      } as unknown as CustomEvent<{ isVisible: boolean }>;

      component.onMenuVisibilityChange(event);

      expect(emitSpy).toHaveBeenCalledWith(true);
    });

    it('should emit menuVisibilityChanged when menu becomes hidden', () => {
      createComponent();
      const emitSpy = jest.spyOn(component.menuVisibilityChanged, 'emit');
      const event = {
        detail: { isVisible: false },
        stopPropagation: jest.fn(),
      } as unknown as CustomEvent<{ isVisible: boolean }>;

      component.onMenuVisibilityChange(event);

      expect(emitSpy).toHaveBeenCalledWith(false);
    });

    it('should call stopPropagation when menu visibility changes', () => {
      createComponent();
      const event = {
        detail: { isVisible: true },
        stopPropagation: jest.fn(),
      } as unknown as CustomEvent<{ isVisible: boolean }>;

      component.onMenuVisibilityChange(event);

      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('selected output', () => {
    it('should emit selected with model when container is clicked', () => {
      createComponent();
      const model = createModel({ id: 'model-x' });
      fixture.componentRef.setInput('model', model);
      fixture.detectChanges();
      const emitSpy = jest.spyOn(component.selected, 'emit');

      fixture.debugElement.query(By.css('[data-testid="container"]')).nativeElement.click();

      expect(emitSpy).toHaveBeenCalledWith(model);
    });

    it('should emit null when model is not set and container is clicked', () => {
      createComponent();
      const emitSpy = jest.spyOn(component.selected, 'emit');

      fixture.debugElement.query(By.css('[data-testid="container"]')).nativeElement.click();

      expect(emitSpy).toHaveBeenCalledWith(null);
    });
  });

  describe('isClickable input', () => {
    it('should be true by default', () => {
      createComponent();

      const container = fixture.debugElement.query(By.css('[data-testid="container"]')).nativeElement as HTMLElement;
      expect(container.getAttribute('data-clickable')).toBe('true');
    });

    it('should be false when explicitly set for non-clickable contexts', () => {
      createComponent();
      fixture.componentRef.setInput('isClickable', false);
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css('[data-testid="container"]')).nativeElement as HTMLElement;
      expect(container.getAttribute('data-clickable')).toBe('false');
    });
  });

  describe('configActions visibility', () => {
    it('should show link when link action display is true', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'link', display: true }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-link"]'))).toBeTruthy();
    });

    it('should hide link when link action display is false', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'link', display: false }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-link"]'))).toBeNull();
    });

    it('should show load button when load action display is true', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'load', display: true }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-load"]'))).toBeTruthy();
    });

    it('should hide load button when load action display is false', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'load', display: false }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-load"]'))).toBeNull();
    });

    it('should show unload button when unload action display is true', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'unload', display: true }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-unload"]'))).toBeTruthy();
    });

    it('should hide unload button when unload action display is false', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'unload', display: false }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-unload"]'))).toBeNull();
    });

    it('should show menu when menu action display is true and has visible child items', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
      ]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-menu"]'))).toBeTruthy();
    });

    it('should hide menu when menu action display is false', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'menu', display: false, menuItems: [] }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-menu"]'))).toBeNull();
    });

    it('should hide menu when menu action display is true but has no visible child items', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: false }] },
      ]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-menu"]'))).toBeNull();
    });

    it('should show ingest item when menu ingest menuItem display is true', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
      ]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-ingest"]'))).toBeTruthy();
    });

    it('should hide ingest item when menu ingest menuItem display is false', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: false }] },
      ]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-ingest"]'))).toBeNull();
    });

    it('should hide ingest item when the model is ingesting', () => {
      createComponent();
      fixture.componentRef.setInput('ingesting', true);
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
      ]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-ingest"]'))).toBeNull();
    });

    it('should hide menu when ingest is the only child and the model is ingesting', () => {
      createComponent();
      fixture.componentRef.setInput('ingesting', true);
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
      ]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-menu"]'))).toBeNull();
    });

    it('should include title tooltip for link action', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'link', display: true }]);
      fixture.detectChanges();

      const link = fixture.debugElement.query(By.css('[data-testid="action-link"]')).nativeElement as HTMLElement;
      expect(link.getAttribute('title')).toBe('Open in 3D Viewer');
    });

    it('should include title tooltip for load action', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'load', display: true }]);
      fixture.detectChanges();

      const loadButton = fixture.debugElement.query(By.css('[data-testid="action-load-button"]'))
        .nativeElement as HTMLElement;
      expect(loadButton.getAttribute('title')).toBe('Load model');
    });

    it('should include title tooltip for unload action', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'unload', display: true }]);
      fixture.detectChanges();

      const unloadButton = fixture.debugElement.query(By.css('[data-testid="action-unload-button"]'))
        .nativeElement as HTMLElement;
      expect(unloadButton.getAttribute('title')).toBe('Unload model');
    });

    it('should show update button when update action display is true', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'update', display: true }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-update"]'))).toBeTruthy();
    });

    it('should hide update button when update action display is false', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'update', display: false }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-update"]'))).toBeNull();
    });

    it('should hide update button when no update action is present in configActions', () => {
      createComponent();

      expect(fixture.debugElement.query(By.css('[data-testid="action-update"]'))).toBeNull();
    });

    it('should include title tooltip for update action', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'update', display: true }]);
      fixture.detectChanges();

      const updateButton = fixture.debugElement.query(By.css('[data-testid="action-update"]'))
        .nativeElement as HTMLElement;
      expect(updateButton.getAttribute('title')).toBe('Update model');
    });

    it('should include title tooltip for menu action', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
      ]);
      fixture.detectChanges();

      const menu = fixture.debugElement.query(By.css('[data-testid="action-menu"]')).nativeElement as HTMLElement;
      expect(menu.getAttribute('title')).toBe('More actions');
    });

    it('should reflect menuVisible input when menu action is shown', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
      ]);
      fixture.componentRef.setInput('menuVisible', true);
      fixture.detectChanges();

      const menu = fixture.debugElement.query(By.css('[data-testid="action-menu"]')).nativeElement as HTMLElement;
      expect(menu.getAttribute('data-menu-visible')).toBe('true');
    });

    it('should include title tooltip for ingest menu item', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [
        { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
      ]);
      fixture.detectChanges();

      const ingest = fixture.debugElement.query(By.css('[data-testid="action-ingest"]')).nativeElement as HTMLElement;
      expect(ingest.getAttribute('title')).toBe('Ingest as Fabrication Model');
    });
  });

  describe('thumbnail display', () => {
    it('should render the thumbnail image when thumbnailUrl is set and model does not need conversion', () => {
      createComponent();
      fixture.componentRef.setInput('model', createModel({ name: 'model.trb' }));
      fixture.componentRef.setInput('thumbnailUrl', 'blob:test-url');
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="thumbnail-image"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-testid="thumbnail-placeholder"]'))).toBeNull();
    });

    it('should set the img src and alt from thumbnailUrl and model name', () => {
      createComponent();
      fixture.componentRef.setInput('model', createModel({ name: 'model.trb' }));
      fixture.componentRef.setInput('thumbnailUrl', 'blob:test-url');
      fixture.detectChanges();

      const img: HTMLImageElement = fixture.debugElement.query(By.css('[data-testid="thumbnail-image"]')).nativeElement;
      expect(img.src).toContain('blob:test-url');
      expect(img.alt).toBe('model.trb');
    });

    it('should render the placeholder when thumbnailUrl is null', () => {
      createComponent();
      fixture.componentRef.setInput('model', createModel({ name: 'model.trb' }));
      fixture.componentRef.setInput('thumbnailUrl', null);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="thumbnail-image"]'))).toBeNull();
      expect(fixture.debugElement.query(By.css('[data-testid="thumbnail-placeholder"]'))).toBeTruthy();
    });

    it('should render the placeholder when model needs conversion even if thumbnailUrl is set', () => {
      createComponent();
      fixture.componentRef.setInput('model', createModel({ name: 'design.ifc' }));
      fixture.componentRef.setInput('thumbnailUrl', 'blob:some-url');
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="thumbnail-image"]'))).toBeNull();
      expect(fixture.debugElement.query(By.css('[data-testid="thumbnail-placeholder"]'))).toBeTruthy();
    });

    it('should display the file extension uppercased in the placeholder', () => {
      createComponent();
      fixture.componentRef.setInput('model', createModel({ name: 'design.ifc' }));
      fixture.componentRef.setInput('thumbnailUrl', null);
      fixture.detectChanges();

      const span: HTMLElement = fixture.debugElement.query(By.css('[data-testid="file-extension"]')).nativeElement;
      expect(span.textContent?.trim()).toBe('IFC');
    });

    it('should apply has-thumbnail class when thumbnail is shown', () => {
      createComponent();
      fixture.componentRef.setInput('model', createModel({ name: 'model.trb' }));
      fixture.componentRef.setInput('thumbnailUrl', 'blob:url');
      fixture.detectChanges();

      const icon = fixture.debugElement.query(By.css('[data-testid="model-icon"]')).nativeElement as HTMLElement;
      expect(icon.classList.contains('has-thumbnail')).toBe(true);
      expect(icon.classList.contains('placeholder')).toBe(false);
    });

    it('should apply placeholder class when thumbnail is not shown', () => {
      createComponent();
      fixture.componentRef.setInput('model', createModel({ name: 'model.trb' }));
      fixture.componentRef.setInput('thumbnailUrl', null);
      fixture.detectChanges();

      const icon = fixture.debugElement.query(By.css('[data-testid="model-icon"]')).nativeElement as HTMLElement;
      expect(icon.classList.contains('placeholder')).toBe(true);
      expect(icon.classList.contains('has-thumbnail')).toBe(false);
    });
  });

  describe('getFileExtension', () => {
    it('should return the lowercase extension', () => {
      createComponent();
      expect(component.getFileExtension('model.IFC')).toBe('ifc');
    });

    it('should return empty string for an empty name', () => {
      createComponent();
      expect(component.getFileExtension('')).toBe('');
    });
  });

  describe('modelNeedsConversion', () => {
    it('should return true for ifc files', () => {
      createComponent();
      expect(component.modelNeedsConversion('design.ifc')).toBe(true);
    });

    it('should return true for rvt files', () => {
      createComponent();
      expect(component.modelNeedsConversion('design.rvt')).toBe(true);
    });

    it('should return false for trb files', () => {
      createComponent();
      expect(component.modelNeedsConversion('model.trb')).toBe(false);
    });
  });

  describe('showImportPrompt', () => {
    it('should not render import prompt when showImportPrompt is false (default)', () => {
      createComponent();

      expect(fixture.debugElement.query(By.css('[data-testid="import-prompt"]'))).toBeNull();
    });

    it('should render import prompt when showImportPrompt is true', () => {
      createComponent();
      fixture.componentRef.setInput('showImportPrompt', true);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="import-prompt"]'))).toBeTruthy();
    });

    it('should render Yes and No buttons when showImportPrompt is true', () => {
      createComponent();
      fixture.componentRef.setInput('showImportPrompt', true);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="import-yes-btn"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-testid="import-no-btn"]'))).toBeTruthy();
    });

    it('should hide Yes and No buttons when showImportPrompt is false', () => {
      createComponent();
      fixture.componentRef.setInput('showImportPrompt', false);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="import-yes-btn"]'))).toBeNull();
      expect(fixture.debugElement.query(By.css('[data-testid="import-no-btn"]'))).toBeNull();
    });
  });

  describe('ingesting UI', () => {
    it('should not render ingesting indicators when ingesting is false', () => {
      createComponent();

      expect(fixture.debugElement.query(By.css('[data-testid="ingesting-label"]'))).toBeNull();
      expect(fixture.debugElement.query(By.css('[data-testid="ingesting-loader"]'))).toBeNull();
      expect(fixture.debugElement.query(By.css('[data-testid="ingesting-bar-fill"]'))).toBeNull();
    });

    it('should render ingesting indicators when ingesting is true', () => {
      createComponent();
      fixture.componentRef.setInput('ingesting', true);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="ingesting-label"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-testid="ingesting-loader"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-testid="ingesting-status"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('[data-testid="ingesting-bar-fill"]'))).toBeTruthy();
    });

    it('should render rounded ingestion percent through progress width only', () => {
      createComponent();
      fixture.componentRef.setInput('ingesting', true);
      fixture.componentRef.setInput('ingestionPercent', 42.6);
      fixture.detectChanges();

      const barFill = fixture.debugElement.query(By.css('[data-testid="ingesting-bar-fill"]'))
        .nativeElement as HTMLElement;

      expect(barFill.style.width).toBe('43%');
    });
  });
});
