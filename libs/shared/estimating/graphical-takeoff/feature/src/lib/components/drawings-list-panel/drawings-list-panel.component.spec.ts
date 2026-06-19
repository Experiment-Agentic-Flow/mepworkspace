import { ScrollingModule } from '@angular/cdk/scrolling';
import {
  Component,
  provideZoneChangeDetection,
  signal,
  SimpleChange,
  SimpleChanges,
  WritableSignal,
} from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { DrawingsListPanelItemComponent } from '../drawings-list-panel-item/drawings-list-panel-item.component';
import { DrawingsListPanelComponent } from './drawings-list-panel.component';

describe('DrawingsListPanelComponent', () => {
  let component: DrawingsListPanelComponent;
  let fixture: ComponentFixture<DrawingsListPanelComponent>;

  @Component({
    selector: 'mep-connect-drawings-folders-dropdown',
    template: '',
  })
  class MockConnectDrawingsDropdownFoldersComponent {}

  @Component({
    selector: 'mep-drawing-filter-text',
    template: '',
  })
  class MockDrawingFilterTextComponent {}

  let router: Router;
  let currentActiveDrawings: Drawing[];
  let allActiveDrawings: WritableSignal<Drawing[]>;
  let filteredActiveDrawings: WritableSignal<Drawing[]>;
  let drawingsFacade: DrawingsFacade;
  let drawingsApi: DrawingsApi;

  beforeEach(async () => {
    jest.resetAllMocks();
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
        numberText: 'number-3',
        hasAnnotations: false,
        isDigitalDrawing: false,
        status: 0,
      } as Drawing,
    ];

    allActiveDrawings = signal([
      ...currentActiveDrawings,
      <Drawing>{
        id: 'id:5',
        name: 'drawing-name-5',
        hasAnnotations: false,
        isDigitalDrawing: false,
        status: 0,
      },
    ]);
    filteredActiveDrawings = signal(currentActiveDrawings);
    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings,
      filteredActiveDrawings,
    });

    router = MockService(Router);
    spyOnAllFunctions(router);
    router.createUrlTree = jest.fn().mockReturnValue({});
    router.serializeUrl = jest.fn().mockReturnValue('/drawing-viewer?drawingId=test');

    drawingsApi = MockService(DrawingsApi, { selectDrawing: jest.fn() });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
        MockModule(ScrollingModule),
      ],
      declarations: [
        DrawingsListPanelComponent,
        MockConnectDrawingsDropdownFoldersComponent,
        MockDrawingFilterTextComponent,
        MockComponent(DrawingsListPanelItemComponent),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: Router, useValue: router },
        { provide: DrawingsApi, useValue: drawingsApi },
        provideZoneChangeDetection(),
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
      expect(component.allDrawingsCount()).toEqual(5);
      expect(component.detachedMode).toEqual(false);
      expect(component.filteredDrawings()).toEqual(currentActiveDrawings);
    });

    it('should filter drawings list', () => {
      filteredActiveDrawings.set([currentActiveDrawings[2]]);

      createComponent();

      expect(component.filteredDrawings()).toEqual([currentActiveDrawings[2]]);
    });

    it('should filter drawings list when search key are found on number text', () => {
      filteredActiveDrawings.set([currentActiveDrawings[2], currentActiveDrawings[3]]);

      createComponent();

      expect(component.filteredDrawings()).toEqual([currentActiveDrawings[2], currentActiveDrawings[3]]);
    });
  });

  describe('ngOnChanges', () => {
    it('should scroll to active drawing when "activeDrawing" input is changed with defined value', fakeAsync(() => {
      createComponent();
      tick(101); // called once from afterViewInit

      const scrollToIndexSpy = jest.spyOn(component.cdkVirtualScrollViewport, 'scrollToIndex');
      component.activeDrawing = { id: 'id:3' } as Drawing;
      const changes: SimpleChanges = {
        activeDrawing: new SimpleChange(null, { id: 'active-drawing-Id' }, false),
      };

      component.ngOnChanges(changes);

      tick(101);

      expect(scrollToIndexSpy).toHaveBeenCalledExactlyOnceWith(2, 'smooth');
    }));

    it('should not scroll to active drawing when "activeDrawing" input is changed with undefined value', fakeAsync(() => {
      createComponent();
      tick(101); // called once from afterViewInit

      const scrollToIndexSpy = jest.spyOn(component.cdkVirtualScrollViewport, 'scrollToIndex');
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

      const scrollToIndexSpy = jest.spyOn(component.cdkVirtualScrollViewport, 'scrollToIndex');
      component.activeDrawing = { id: 'id:3' } as Drawing;

      component.ngAfterViewInit();

      tick(101);

      expect(scrollToIndexSpy).toHaveBeenCalledExactlyOnceWith(2, 'smooth');
    }));
  });

  describe('onOpenInDetachedWindow', () => {
    it('should call open window and set stateOptions in detachWindow mode', () => {
      const detachedWindow = {} as Window;
      const openSpy = jest.spyOn(window, 'open').mockReturnValue(detachedWindow);

      createComponent();
      component.onOpenInDetachedWindow('test');

      expect(openSpy).toHaveBeenCalled();
      expect(detachedWindow['stateOptions']).toEqual({ isDetached: true, activeDrawingId: 'test' });
    });
  });

  describe('setActiveDrawing', () => {
    it('should not set active drawing for the same active drawing', () => {
      createComponent();
      component.activeDrawing = {
        id: 'drawing-Id',
      } as Drawing;

      jest.spyOn(drawingsApi, 'selectDrawing').mockImplementation(() => {});
      component.setActiveDrawing('drawing-Id');

      expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();
    });

    it('should set active drawing ', () => {
      createComponent();
      component.activeDrawing = {
        id: 'other-drawing-Id',
      } as Drawing;

      jest.spyOn(drawingsApi, 'selectDrawing').mockImplementation(() => {});
      component.setActiveDrawing('drawing-Id');

      expect(drawingsApi.selectDrawing).toHaveBeenCalledExactlyOnceWith('drawing-Id');
    });
  });

  describe('onCdkVirtualScrollViewportResize', () => {
    it('should re-render cdkVirtualScrollViewport if it exists', () => {
      createComponent();
      jest.spyOn(component.cdkVirtualScrollViewport, 'checkViewportSize').mockImplementation(() => {});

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
