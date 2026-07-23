import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { NEVER, of } from 'rxjs';
import { featureScopeFactory } from '../../../transloco.scope';
import { ProjectsToolbarPanelComponent } from './projects-toolbar-panel.component';

describe('ProjectsToolbarPanelComponent', () => {
  let component: ProjectsToolbarPanelComponent;
  let fixture: ComponentFixture<ProjectsToolbarPanelComponent>;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    jest.resetAllMocks();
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
    it('should not emit retryRequested when panel is closed', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.detectChanges();
      flushMicrotasks();

      expect(retrySpy).not.toHaveBeenCalled();
    }));

    it('should emit retryRequested when panel is open, not loading, no error, and no projects', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', null);
      fixture.componentRef.setInput('projects', []);
      component.open();
      fixture.detectChanges();
      flushMicrotasks();

      expect(retrySpy).toHaveBeenCalled();
    }));

    it('should not emit retryRequested when loading is true', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.componentRef.setInput('loading', true);
      fixture.componentRef.setInput('errorMessage', null);
      fixture.componentRef.setInput('projects', []);
      component.open();
      fixture.detectChanges();
      flushMicrotasks();

      expect(retrySpy).not.toHaveBeenCalled();
    }));

    it('should not emit retryRequested when errorMessage is set', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', 'Error occurred');
      fixture.componentRef.setInput('projects', []);
      component.open();
      fixture.detectChanges();
      flushMicrotasks();

      expect(retrySpy).not.toHaveBeenCalled();
    }));

    it('should not emit retryRequested when projects are available', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');

      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', null);
      fixture.componentRef.setInput('projects', [{ id: '1' } as any]);
      component.open();
      fixture.detectChanges();
      flushMicrotasks();

      expect(retrySpy).not.toHaveBeenCalled();
    }));
  });

  describe('Panel Resize (onPanelResizing)', () => {
    it('should update panel size on valid resizing event', () => {
      component.onPanelResizing({ size: 500 });
      expect(component.panelSize()).toBe(500);
    });

    it('should not update panel size when size is zero', () => {
      component.onPanelResizing({ size: 0 });
      expect(component.panelSize()).toBe(340);
    });

    it('should not update panel size when event is null', () => {
      component.onPanelResizing(null as any);
      expect(component.panelSize()).toBe(340);
    });

    it('should not update panel size when resized with negative size', () => {
      component.onPanelResized({ size: -5 });
      expect(component.panelSize()).toBe(340);
    });
  });

  describe('Computed widths', () => {
    it('should compute reservedWidth including panel when open', () => {
      component.open();
      expect(component.reservedWidth()).toBe(40 + 340);
    });

    it('should compute reservedWidth as rail-only when closed', () => {
      component.close();
      expect(component.reservedWidth()).toBe(40);
    });

    it('should compute panelLayoutWidth as panel size when open', () => {
      component.open();
      expect(component.panelLayoutWidth()).toBe(340);
    });

    it('should compute panelLayoutWidth as zero when closed', () => {
      component.close();
      expect(component.panelLayoutWidth()).toBe(0);
    });
  });

  describe('Effect: retry on empty projects', () => {
    it('should emit retryRequested when opened with no projects and no error', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');
      fixture.componentRef.setInput('projects', []);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', null);
      component.open();
      fixture.detectChanges();
      flushMicrotasks();
      expect(retrySpy).toHaveBeenCalled();
    }));

    it('should not emit retryRequested when panel is loading', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');
      fixture.componentRef.setInput('loading', true);
      component.open();
      fixture.detectChanges();
      flushMicrotasks();
      expect(retrySpy).not.toHaveBeenCalled();
    }));

    it('should not emit retryRequested when error message is set', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', 'Network error');
      component.open();
      fixture.detectChanges();
      flushMicrotasks();
      expect(retrySpy).not.toHaveBeenCalled();
    }));

    it('should not emit retryRequested when projects exist', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');
      fixture.componentRef.setInput('projects', [{ id: '1' }]);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', null);
      component.open();
      fixture.detectChanges();
      flushMicrotasks();
      expect(retrySpy).not.toHaveBeenCalled();
    }));

    it('should re-run effect with isOpen false when panel is closed after being open', fakeAsync(() => {
      const retrySpy = jest.spyOn(component.retryRequested, 'emit');
      fixture.componentRef.setInput('projects', [{ id: '1' }]);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('errorMessage', null);

      component.open();
      fixture.detectChanges();
      flushMicrotasks();

      component.close();
      fixture.detectChanges();
      flushMicrotasks();

      // retryRequested should not fire when panel is closed
      expect(retrySpy).not.toHaveBeenCalled();
    }));
  });

  describe('filterToolBadges', () => {
    it('should return empty object when activeFilterCount is 0', () => {
      fixture.componentRef.setInput('activeFilterCount', 0);
      expect(component.filterToolBadges()).toEqual({});
    });

    it('should return filter badge count when activeFilterCount is greater than 0', () => {
      fixture.componentRef.setInput('activeFilterCount', 3);
      expect(component.filterToolBadges()).toEqual({ filter: 3 });
    });
  });

  describe('filterToolTooltips', () => {
    it('should return empty object when activeFilterCount is 0', () => {
      jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('filter(s) active'));
      fixture.componentRef.setInput('activeFilterCount', 0);
      expect(component.filterToolTooltips()).toEqual({});
    });

    it('should return filter tooltip with count and active text when filters are applied', () => {
      jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('filter(s) active'));

      fixture.destroy();
      fixture = TestBed.createComponent(ProjectsToolbarPanelComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('activeFilterCount', 2);

      expect(component.filterToolTooltips()).toEqual({ filter: '2 filter(s) active' });
    });
  });
});
