import { CommonModule } from '@angular/common';
import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import { ProjectsToolbarPanelComponent } from './projects-toolbar-panel.component';

@Component({
  selector: 'fabui-projects-filter-panel-content',
  template: '',
  standalone: true,
})
class MockProjectsFilterPanelContentComponent {
  projects: any;
  currentFilterState: any;
  filterChange: any;
  closeRequested: any;
}

describe('ProjectsToolbarPanelComponent', () => {
  let component: ProjectsToolbarPanelComponent;
  let fixture: ComponentFixture<ProjectsToolbarPanelComponent>;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectsToolbarPanelComponent,
        CommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockProjectsFilterPanelContentComponent,
      ],
      providers: [
        {
          provide: TRANSLOCO_SCOPE,
          useFactory: featureScopeFactory,
          multi: true,
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(ProjectsToolbarPanelComponent, {
        remove: {
          imports: [],
        },
        add: {
          imports: [CommonModule, TranslocoTestingModule, MockProjectsFilterPanelContentComponent],
        },
      })
      .compileComponents();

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
      expect(component.animationsEnabled()).toBe(false);
      expect(component.isMobileViewport()).toBe(false);
      expect(component.panelFullyOpen()).toBe(false);
      expect(component.isOpen()).toBe(false);
      expect(component.isClosing()).toBe(false);
      expect(component.activeView()).toBe('filters');
      expect(component.panelWidth()).toBe(340);
    });

    it('should have default input values', () => {
      expect(component.mode()).toBe('docked');
      expect(component.position()).toBe('right');
      expect(component.projects()).toEqual([]);
      expect(component.activeFilterCount()).toBe(0);
    });
  });

  describe('Panel Open/Close', () => {
    it('should open the panel', fakeAsync(() => {
      const emitSpy = jest.spyOn(component.opened, 'emit');

      component.open();
      expect(component.isOpen()).toBe(true);
      expect(emitSpy).toHaveBeenCalled();

      tick(350);
      expect(component.panelFullyOpen()).toBe(true);
    }));

    it('should close the panel on desktop', fakeAsync(() => {
      const emitSpy = jest.spyOn(component.closed, 'emit');
      component.isMobileViewport.set(false);

      component.open();
      tick(350);

      component.close();
      expect(component.isClosing()).toBe(true);

      tick(300);
      expect(component.isOpen()).toBe(false);
      expect(component.isClosing()).toBe(false);
      expect(emitSpy).toHaveBeenCalled();
    }));

    it('should close the panel on mobile', fakeAsync(() => {
      const emitSpy = jest.spyOn(component.closed, 'emit');
      component.isMobileViewport.set(true);

      component.open();
      tick(350);

      component.close();
      expect(component.isClosing()).toBe(false);

      tick(300);
      expect(component.isOpen()).toBe(false);
      expect(emitSpy).toHaveBeenCalled();
    }));

    it('should toggle panel open/close', fakeAsync(() => {
      expect(component.isOpen()).toBe(false);

      component.toggle();
      expect(component.isOpen()).toBe(true);

      component.toggle();
      tick(300);
      tick(350);
      expect(component.isOpen()).toBe(false);
    }));

    it('should call onPanelClosed when panel is closed externally', fakeAsync(() => {
      const emitSpy = jest.spyOn(component.closed, 'emit');

      component.open();
      tick(350);

      component.onPanelClosed();
      tick(300);

      expect(component.isOpen()).toBe(false);
      expect(component.panelFullyOpen()).toBe(false);
      expect(emitSpy).toHaveBeenCalled();
    }));

    it('should clear panel-fully-open flag when closing', fakeAsync(() => {
      component.open();
      tick(350);
      expect(component.panelFullyOpen()).toBe(true);

      component.close();
      expect(component.panelFullyOpen()).toBe(false);

      tick(300);
    }));
  });

  describe('Computed Properties', () => {
    it('should compute panelSliderStyle correctly when panel is open', () => {
      component.isOpen.set(true);
      component.isClosing.set(false);
      component.panelWidth.set(340);

      const style = component.panelSliderStyle();
      expect(style.width).toBe('340px');
    });

    it('should compute panelSliderStyle with 0 width when panel is closed', () => {
      component.isOpen.set(false);
      component.isClosing.set(false);

      const style = component.panelSliderStyle();
      expect(style.width).toBe('0px');
    });

    it('should compute shouldShowPanel correctly', () => {
      component.isOpen.set(false);
      component.isClosing.set(false);
      expect(component.shouldShowPanel()).toBe(false);

      component.isOpen.set(true);
      expect(component.shouldShowPanel()).toBe(true);

      component.isOpen.set(false);
      component.isClosing.set(true);
      expect(component.shouldShowPanel()).toBe(true);
    });

    it('should compute toolbarItems with filter button', () => {
      const items = component.toolbarItems();
      expect(items.length).toBeGreaterThan(0);

      const filterItem = items.find((item) => item.id === 'filters');
      expect(filterItem).toBeDefined();
      expect(filterItem?.icon).toBe('filter');
    });

    it('should show no badge when no active filters (default)', () => {
      const items = component.toolbarItems();
      const filterItem = items.find((item) => item.id === 'filters');
      expect(filterItem?.badge).toBeUndefined();
    });

    it('should mark filter button as active when panel is open and viewing filters', () => {
      component.isOpen.set(true);
      component.activeView.set('filters');

      const items = component.toolbarItems();
      const filterItem = items.find((item) => item.id === 'filters');
      expect(filterItem?.active).toBe(true);
    });

    it('should compute headerActions with close button', () => {
      const actions = component.headerActions();
      expect(actions.length).toBe(1);
      expect(actions[0].icon).toBe('close');
    });
  });

  describe('Toolbar Item Click', () => {
    it('should open filters panel when clicking filter button when closed', () => {
      const emitSpy = jest.spyOn(component.opened, 'emit');

      component.onToolbarItemClick({ id: 'filters' } as any);

      expect(component.isOpen()).toBe(true);
      expect(component.activeView()).toBe('filters');
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should close panel when clicking active filter button', fakeAsync(() => {
      component.isOpen.set(true);
      component.activeView.set('filters');

      const emitSpy = jest.spyOn(component.closed, 'emit');

      component.onToolbarItemClick({ id: 'filters' } as any);

      tick(300);
      expect(component.isOpen()).toBe(false);
      expect(emitSpy).toHaveBeenCalled();
    }));
  });

  describe('onCloseRequested', () => {
    it('should close the panel when close is requested', fakeAsync(() => {
      component.open();
      tick(350);
      expect(component.isOpen()).toBe(true);

      component.onCloseRequested();
      tick(300);

      expect(component.isOpen()).toBe(false);
    }));
  });

  describe('onResizeChanged', () => {
    it('should update panel width on resize changed', () => {
      const emitSpy = jest.spyOn(component.resizeChanged, 'emit');

      component.onResizeChanged({ width: 400, layout: 'right' });

      expect(component.panelWidth()).toBe(400);
      expect(emitSpy).toHaveBeenCalledWith({
        width: 400,
        layout: 'right',
      });
    });

    it('should emit resize changed event without updating width if width is not provided', () => {
      component.panelWidth.set(340);
      const emitSpy = jest.spyOn(component.resizeChanged, 'emit');

      component.onResizeChanged({ layout: 'left' });

      expect(component.panelWidth()).toBe(340);
      expect(emitSpy).toHaveBeenCalledWith({
        layout: 'left',
      });
    });
  });

  describe('openFilters', () => {
    it('should open filters panel programmatically', () => {
      const emitSpy = jest.spyOn(component.opened, 'emit');

      component.openFilters();

      expect(component.activeView()).toBe('filters');
      expect(component.isOpen()).toBe(true);
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should cleanup subscriptions on destroy', fakeAsync(() => {
      const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'complete');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    }));

    it('should clear open animation timer on destroy', fakeAsync(() => {
      component.open();

      component.ngOnDestroy();

      tick(350);
      expect(component['openAnimationTimer']).toBeNull();
    }));
  });
});
