import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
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
  });
});
