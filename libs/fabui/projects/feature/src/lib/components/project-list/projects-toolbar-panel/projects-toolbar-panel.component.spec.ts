import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { NEVER, of } from 'rxjs';
import { featureScopeFactory } from '../../../transloco.scope';
import { ProjectsToolbarPanelComponent } from './projects-toolbar-panel.component';

describe('ProjectsToolbarPanelComponent', () => {
  let component: ProjectsToolbarPanelComponent;
  let fixture: ComponentFixture<ProjectsToolbarPanelComponent>;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    TestBed.overrideComponent(ProjectsToolbarPanelComponent, {
      set: {
        imports: [],
        template: '',
      },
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
      providers: [
        {
          provide: TRANSLOCO_SCOPE,
          useFactory: featureScopeFactory,
          multi: true,
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('Mocked Translation'));

    fixture = TestBed.createComponent(ProjectsToolbarPanelComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    if (fixture) {
      fixture.destroy();
    }
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should have default signal values on creation', () => {
      expect(component.isOpen()).toBe(false);
      expect(component.panelSize()).toBe(340);
    });

    it('should have default input values', () => {
      expect(component.position()).toBe('right');
      expect(component.projects()).toEqual([]);
      expect(component.activeFilterCount()).toBe(0);
    });
  });

  describe('Panel Open/Close', () => {
    it('should open the panel', () => {
      const emitSpy = jest.spyOn(component.opened, 'emit');

      component.open();
      expect(component.isOpen()).toBe(true);
    });

    it('should close the panel', () => {
      component.open();
      expect(component.isOpen()).toBe(true);

      component.close();
      expect(component.isOpen()).toBe(false);
    });

    it('should toggle panel open/close', () => {
      expect(component.isOpen()).toBe(false);

      component.toggle();
      expect(component.isOpen()).toBe(true);

      component.toggle();
      expect(component.isOpen()).toBe(false);
    });
  });

  describe('Computed Properties', () => {
    it('should compute panelTitle from translation signal', () => {
      const title = component.panelTitle();
      expect(typeof title).toBe('string');
    });

    it('should compute toolbarTools correctly', () => {
      const tools = component.toolbarTools();
      expect(tools).toContain('filter');
    });
  });

  describe('Event Handlers', () => {
    it('should toggle panel when toolbar button is clicked', () => {
      component.onToolbarButtonClick({ id: 'filter' });
      expect(component.isOpen()).toBe(true);

      component.onToolbarButtonClick({ id: 'filter' });
      expect(component.isOpen()).toBe(false);
    });

    it('should close panel when close is requested', () => {
      component.open();
      expect(component.isOpen()).toBe(true);

      component.onCloseRequested();
      expect(component.isOpen()).toBe(false);
    });

    it('should emit resize event with size', () => {
      const emitSpy = jest.spyOn(component.resizeChanged, 'emit');

      component.onPanelResized({ size: 400 });

      expect(emitSpy).toHaveBeenCalledWith({ size: 400 });
    });

    it('should not update panelSize when onPanelResized receives a non-numeric size', () => {
      const emitSpy = jest.spyOn(component.resizeChanged, 'emit');

      component.onPanelResized({ size: 'large' as any });

      expect(component.panelSize()).toBe(340);
      expect(emitSpy).toHaveBeenCalledWith({ size: 'large' });
    });
  });

  describe('Panel Resizing', () => {
    it('should update panelSize when onPanelResizing receives a valid positive size', () => {
      component.onPanelResizing({ size: 450 });

      expect(component.panelSize()).toBe(450);
    });

    it('should not update panelSize when onPanelResizing receives size of zero', () => {
      component.onPanelResizing({ size: 0 });

      expect(component.panelSize()).toBe(340);
    });

    it('should not update panelSize when onPanelResizing receives a negative size', () => {
      component.onPanelResizing({ size: -10 } as any);

      expect(component.panelSize()).toBe(340);
    });
  });

  describe('Computed Width Properties', () => {
    it('should compute panelLayoutWidth as 0 when panel is closed', () => {
      expect(component.panelLayoutWidth()).toBe(0);
    });

    it('should compute panelLayoutWidth as panelSize when panel is open', () => {
      component.open();

      expect(component.panelLayoutWidth()).toBe(component.panelSize());
    });

    it('should compute reservedWidth as toolbarRailWidth when panel is closed', () => {
      expect(component.reservedWidth()).toBe(component.toolbarRailWidth);
    });

    it('should compute reservedWidth as toolbarRailWidth plus panelSize when panel is open', () => {
      component.open();

      expect(component.reservedWidth()).toBe(component.toolbarRailWidth + component.panelSize());
    });
  });

  describe('Translation Fallbacks', () => {
    it('should fall back to "Filters" when translation returns a falsy value', () => {
      jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of(null as any));

      fixture.destroy();
      fixture = TestBed.createComponent(ProjectsToolbarPanelComponent);
      component = fixture.componentInstance;

      expect(component.panelTitle()).toBe('Filters');
    });

    it('should return "Filters" from panelTitle when translation is whitespace-only', () => {
      jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('   '));

      fixture.destroy();
      fixture = TestBed.createComponent(ProjectsToolbarPanelComponent);
      component = fixture.componentInstance;

      expect(component.panelTitle()).toBe('Filters');
    });

    it('should return "Filters" from panelTitle when translation has not yet loaded', () => {
      jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(NEVER);

      fixture.destroy();
      fixture = TestBed.createComponent(ProjectsToolbarPanelComponent);
      component = fixture.componentInstance;

      expect(component.panelTitle()).toBe('Filters');
    });
  });

  describe('Retry Effect', () => {
    it('should not emit retryRequested when panel is closed', () => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      TestBed.flushEffects();

      expect(retrySpy).not.toHaveBeenCalled();
    });

    it('should emit retryRequested when panel is open, not loading, no error, and no projects', () => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', null);
      fixture.componentRef.setInput('projects', []);
      component.open();
      TestBed.flushEffects();

      expect(retrySpy).toHaveBeenCalled();
    });

    it('should not emit retryRequested when loading is true', () => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.componentRef.setInput('loading', true);
      fixture.componentRef.setInput('errorMessage', null);
      fixture.componentRef.setInput('projects', []);
      component.open();
      TestBed.flushEffects();

      expect(retrySpy).not.toHaveBeenCalled();
    });

    it('should not emit retryRequested when errorMessage is set', () => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', 'Error occurred');
      fixture.componentRef.setInput('projects', []);
      component.open();
      TestBed.flushEffects();

      expect(retrySpy).not.toHaveBeenCalled();
    });

    it('should not emit retryRequested when projects are available', () => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', null);
      fixture.componentRef.setInput('projects', [{ id: '1' } as any]);
      component.open();
      TestBed.flushEffects();

      expect(retrySpy).not.toHaveBeenCalled();
    });
  });
});
