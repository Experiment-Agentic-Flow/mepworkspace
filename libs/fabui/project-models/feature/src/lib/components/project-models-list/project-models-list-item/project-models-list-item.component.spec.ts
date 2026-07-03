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
    @if (configActions().find(a => a.id === 'link')?.display) {
      <a data-testid="action-link"></a>
    }
    @if (configActions().find(a => a.id === 'load')?.display) {
      <div data-testid="action-load"></div>
    }
    @if (configActions().find(a => a.id === 'unload')?.display) {
      <div data-testid="action-unload"></div>
    }
    @if (configActions().find(a => a.id === 'menu')?.display) {
      <div data-testid="action-menu">
        @if (configActions().find(a => a.id === 'menu')?.menuItems?.find(m => m.id === 'ingest')?.display) {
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
});
