import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IModel } from '@hcworkspace/fabui/project-models/models';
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
  <div data-testid="container" (click)="selected.emit(model() ?? null)">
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
      <a data-testid="action-link"></a>
    }
    @if (showLoadAction()) {
      <div data-testid="action-load"></div>
    }
    @if (showUnloadAction()) {
      <div data-testid="action-unload"></div>
    }
    @if (showMenuAction()) {
      <div data-testid="action-menu">
        @if (showIngestMenuItem()) {
          <div data-testid="action-ingest"></div>
        }
      </div>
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

    it('should show menu when menu action display is true', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'menu', display: true, menuItems: [] }]);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[data-testid="action-menu"]'))).toBeTruthy();
    });

    it('should hide menu when menu action display is false', () => {
      createComponent();
      fixture.componentRef.setInput('configActions', [{ id: 'menu', display: false, menuItems: [] }]);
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

      const img: HTMLImageElement = fixture.debugElement.query(By.css('[data-testid="thumbnail-image"]'))
        .nativeElement;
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
});
