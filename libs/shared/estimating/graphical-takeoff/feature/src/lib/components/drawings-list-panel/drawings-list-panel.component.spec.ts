import { ScrollingModule } from '@angular/cdk/scrolling';
import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ConnectDrawingsDropdownFoldersComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DetachedGraphicalTakeoffStore } from '../../containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';

import { DrawingsListPanelComponent } from './drawings-list-panel.component';

describe('DrawingsListPanelComponent', () => {
  let component: DrawingsListPanelComponent;
  let fixture: ComponentFixture<DrawingsListPanelComponent>;

  let detachedGraphicalTakeOffStore: DetachedGraphicalTakeoffStore;
  let stateService: StateService;
  let router: Router;
  let currentDrawings: Drawing[];

  beforeEach(async () => {
    currentDrawings = [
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

    detachedGraphicalTakeOffStore = MockService(DetachedGraphicalTakeoffStore, {
      selectedDrawingId$: EMPTY,
      selectedDrawing$: EMPTY,
      updateSelectedDrawing: jasmine.createSpy('componentStore.updateSelectedDrawing'),
    });

    stateService = MockService(StateService, {
      drawingsListFilterText$: of(''),
      selectDrawing: () => {},
      setDrawingsListFilterText: () => {},
      currentDrawings$: of(currentDrawings),
      allDrawings$: of([
        ...currentDrawings,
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
          }
        }),
        RouterTestingModule,
        FormsModule,
        MockModule(ScrollingModule),
      ],
      declarations: [DrawingsListPanelComponent, MockComponent(ConnectDrawingsDropdownFoldersComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DetachedGraphicalTakeoffStore, useValue: detachedGraphicalTakeOffStore },
        { provide: StateService, useValue: stateService },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    createComponent();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsListPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initial values', () => {
    it('default values', () => {
      expect(component.activeDrawing).toBeFalsy();
      expect(component.allDrawingsCount).toEqual(5);
      expect(component.detachedMode).toEqual(false);
      expect(component.drawingSearchText).toEqual('');
      expect(component.filteredDrawings).toEqual(currentDrawings);
      expect(component.statusItems).toEqual({
        0: 'en.drawingsFeature.newDrawingList.drawingStatus.none',
        1: 'en.drawingsFeature.newDrawingList.drawingStatus.inProgress',
        2: 'en.drawingsFeature.newDrawingList.drawingStatus.complete',
      });
    });

    it('should filter drawings list', () => {
      stateService.drawingsListFilterText$ = of('name-3');

      createComponent();

      expect(component.drawingSearchText).toEqual('name-3');
      expect(component.filteredDrawings).toEqual([currentDrawings[2]]);
    });
  });

  describe('ngOnChanges', () => {
    it('should scroll to active drawing when "activeDrawing" input is changed with defined value', fakeAsync(() => {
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

      component.openInDetachedWindow('test');

      expect(openSpy).toHaveBeenCalled();
      expect(detachedWindow['stateOptions']).toEqual({ isDetached: true, activeDrawingId: 'test' });
    });
  });

  describe('handleDrawingSearch', () => {
    it('should change drawings filter', () => {
      component.handleDrawingSearch('new-filter');

      expect(stateService.setDrawingsListFilterText).toHaveBeenCalledOnceWith('new-filter');
    });
  });

  describe('setActiveDrawing', () => {
    it('should not set active drawing for the same active drawing', () => {
      component.activeDrawing = {
        id: 'drawing-Id',
      } as Drawing;

      component.setActiveDrawing('drawing-Id');

      expect(detachedGraphicalTakeOffStore.updateSelectedDrawing).not.toHaveBeenCalled();
      expect(stateService.selectDrawing).not.toHaveBeenCalled();
    });

    it('should set active drawing on detached window', () => {
      component.activeDrawing = {
        id: 'other-drawing-Id',
      } as Drawing;

      component.detachedMode = true;

      const drawingId = 'drawing-Id';
      component.setActiveDrawing(drawingId);

      expect(detachedGraphicalTakeOffStore.updateSelectedDrawing).toHaveBeenCalledWith(drawingId);
      expect(stateService.selectDrawing).not.toHaveBeenCalled();
    });

    it('should set active drawing on main window', () => {
      component.activeDrawing = {
        id: 'other-drawing-Id',
      } as Drawing;

      component.setActiveDrawing('drawing-Id');

      expect(stateService.selectDrawing).toHaveBeenCalledOnceWith('drawing-Id');
      expect(detachedGraphicalTakeOffStore.updateSelectedDrawing).not.toHaveBeenCalled();
    });
  });
});
