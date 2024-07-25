import { ScrollingModule } from '@angular/cdk/scrolling';
import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ConnectDrawingsDropdownFoldersComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DetachedGraphicalTakeoffStore } from '../../containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';

import { DrawingsListPanelComponent } from './drawings-list-panel.component';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsApiService } from '@hcworkspace/shared/estimating/drawings/data-access';

describe('DrawingsListPanelComponent', () => {
  let component: DrawingsListPanelComponent;
  let fixture: ComponentFixture<DrawingsListPanelComponent>;

  let detachedGraphicalTakeOffStore: DetachedGraphicalTakeoffStore;
  let stateService: StateService;
  let router: Router;
  let currentActiveDrawings: Drawing[];
  let drawingsApi: DrawingsApi;

  beforeEach(async () => {
    currentActiveDrawings = [
      {
        id: 'id:1',
        name: 'drawing-name-1',
        scale: { name: 'scale-name-1' },
        hasAnnotations: false,
        isDigitalDrawing: true,
        status: 0,
      } as Drawing,
      {
        id: 'id:2',
        name: 'drawing-name-2',
        hasAnnotations: false,
        isDigitalDrawing: true,
        status: 1,
      } as Drawing,
      {
        id: 'id:3',
        name: 'drawing-name-3',
        scale: { name: 'scale-name-2' },
        hasAnnotations: true,
        isDigitalDrawing: true,
        status: 2,
      } as Drawing,
      {
        id: 'id:4',
        name: 'drawing-name-4',
        hasAnnotations: false,
        isDigitalDrawing: false,
        status: 0,
      } as Drawing,
    ];

    drawingsApi = MockService(DrawingsApiService);

    detachedGraphicalTakeOffStore = MockService(DetachedGraphicalTakeoffStore, {
      selectedDrawingId$: EMPTY,
      selectedDrawing$: EMPTY,
      updateSelectedDrawing: jasmine.createSpy('componentStore.updateSelectedDrawing'),
    });

    stateService = MockService(StateService, {
      drawingsListFilterText$: of(''),      
      setDrawingsListFilterText: () => {},
      currentActiveDrawings$: of(currentActiveDrawings),
      allActiveDrawings$: of([
        ...currentActiveDrawings,
        <Drawing>{
          id: 'id:5',
          name: 'drawing-name-5',
          hasAnnotations: false,
          isDigitalDrawing: false,
          status: 0,
        },
      ]),
    });
    spyOnAllFunctions(stateService);

    router = MockService(Router);
    spyOnAllFunctions(router);

    await TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
        FormsModule,
        MockModule(ScrollingModule),
      ],
      declarations: [DrawingsListPanelComponent, MockComponent(ConnectDrawingsDropdownFoldersComponent)],
      providers: [
        { provide: DetachedGraphicalTakeoffStore, useValue: detachedGraphicalTakeOffStore },
        { provide: StateService, useValue: stateService },
        { provide: Router, useValue: router },
        { provide: DrawingsApi, useValue: drawingsApi },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsListPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('initial values', () => {
    it('default values', () => {
      createComponent();
      expect(component.activeDrawing).toBeFalsy();
      expect(component.allDrawingsCount).toEqual(5);
      expect(component.detachedMode).toEqual(false);
      expect(component.drawingSearchText).toEqual('');
      expect(component.filteredDrawings).toEqual(currentActiveDrawings);
      expect(component.statusItems).toEqual({
        0: {
          text: 'drawingsFeature.newDrawingList.drawingStatus.none',
          background: '#CBCDD6',
          textColor: '#252A2E',
        },
        1: {
          text: 'drawingsFeature.newDrawingList.drawingStatus.inProgress',
          background: '#FBAD26',
          textColor: '#252A2E',
        },
        2: {
          text: 'drawingsFeature.newDrawingList.drawingStatus.complete',
          background: '#006638',
          textColor: '#FFFFFF',
        },
        3: {
          text: 'drawingsFeature.newDrawingList.drawingStatus.newVersion',
          background: '#0063A3',
          textColor: '#FFFFFF',
        },
      });
    });

    it('should filter drawings list', () => {
      stateService.drawingsListFilterText$ = of('name-3');

      createComponent();

      expect(component.drawingSearchText).toEqual('name-3');
      expect(component.filteredDrawings).toEqual([currentActiveDrawings[2]]);
    });
  });

  describe('ngOnChanges', () => {
    it('should scroll to active drawing when "activeDrawing" input is changed with defined value', fakeAsync(() => {
      createComponent();
      tick(101); // called once from afterViewInit

      const scrollToIndexSpy = spyOn(component.cdkVirtualScrollViewport, 'scrollToIndex');
      component.activeDrawing = { id: 'id:3' } as Drawing;
      const changes: SimpleChanges = {
        activeDrawing: new SimpleChange(null, { id: 'active-drawing-Id' }, false),
      };

      component.ngOnChanges(changes);

      tick(101);

      expect(scrollToIndexSpy).toHaveBeenCalledOnceWith(2, 'smooth');
    }));

    it('should not scroll to active drawing when "activeDrawing" input is changed with undefined value', fakeAsync(() => {
      createComponent();
      tick(101); // called once from afterViewInit

      const scrollToIndexSpy = spyOn(component.cdkVirtualScrollViewport, 'scrollToIndex');
      component.activeDrawing = { id: 'id:3' } as Drawing;
      const changes: SimpleChanges = {};

      component.ngOnChanges(changes);

      tick(101);

      expect(scrollToIndexSpy).not.toHaveBeenCalled();
    }));
  });

  describe('ngAfterViewInit', () => {
    it('should scroll to active drawing', fakeAsync(() => {
      createComponent();
      tick(101); // called once from afterViewInit

      const scrollToIndexSpy = spyOn(component.cdkVirtualScrollViewport, 'scrollToIndex');
      component.activeDrawing = { id: 'id:3' } as Drawing;

      component.ngAfterViewInit();

      tick(101);

      expect(scrollToIndexSpy).toHaveBeenCalledOnceWith(2, 'smooth');
    }));
  });

  describe('openInDetachedWindow', () => {
    it('should call open window and set stateOptions in detachWindow mode', () => {
      const detachedWindow = {} as Window;
      const openSpy = spyOn(window, 'open').and.returnValue(detachedWindow);

      createComponent();
      component.openInDetachedWindow('test');

      expect(openSpy).toHaveBeenCalled();
      expect(detachedWindow['stateOptions']).toEqual({ isDetached: true, activeDrawingId: 'test' });
    });
  });

  describe('handleDrawingSearch', () => {
    it('should change drawings filter', () => {
      createComponent();
      component.handleDrawingSearch('new-filter');

      expect(stateService.setDrawingsListFilterText).toHaveBeenCalledOnceWith('new-filter');
    });
  });

  describe('setActiveDrawing', () => {
    it('should not set active drawing for the same active drawing', () => {
      createComponent();
      component.activeDrawing = {
        id: 'drawing-Id',
      } as Drawing;

      spyOn(drawingsApi, 'selectDrawing');
      component.setActiveDrawing('drawing-Id');

      expect(detachedGraphicalTakeOffStore.updateSelectedDrawing).not.toHaveBeenCalled();
      expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();
    });

    it('should set active drawing on detached window', () => {
      createComponent();
      component.activeDrawing = {
        id: 'other-drawing-Id',
      } as Drawing;

      component.detachedMode = true;
      spyOn(drawingsApi, 'selectDrawing');

      const drawingId = 'drawing-Id';
      component.setActiveDrawing(drawingId);

      expect(detachedGraphicalTakeOffStore.updateSelectedDrawing).toHaveBeenCalledWith(drawingId);
      expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();
    });

    it('should set active drawing on main window', () => {
      createComponent();
      component.activeDrawing = {
        id: 'other-drawing-Id',
      } as Drawing;

      spyOn(drawingsApi, 'selectDrawing');
      component.setActiveDrawing('drawing-Id');

      expect(drawingsApi.selectDrawing).toHaveBeenCalledOnceWith('drawing-Id');
      expect(detachedGraphicalTakeOffStore.updateSelectedDrawing).not.toHaveBeenCalled();
    });
  });

  describe('onCdkVirtualScrollViewportResize', () => {
    it('should re-render cdkVirtualScrollViewport if it exists', () => {
      createComponent();
      spyOn(component.cdkVirtualScrollViewport, 'checkViewportSize');

      component.onCdkVirtualScrollViewportResize();

      expect(component.cdkVirtualScrollViewport.checkViewportSize).toHaveBeenCalled();
    });

    it('should not throw if cdkVirtualScrollViewport is not set (before view init)', () => {
      fixture = TestBed.createComponent(DrawingsListPanelComponent);
      component = fixture.componentInstance;

      expect(() => {
        component.onCdkVirtualScrollViewportResize();
      }).not.toThrow();
    });
  });
});
