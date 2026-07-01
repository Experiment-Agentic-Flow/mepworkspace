import { ScrollingModule } from '@angular/cdk/scrolling';
import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { DrawingFilterTextComponent } from '../drawing-filter-text/drawing-filter-text.component';
import { DrawingFolderOptionsComponent } from '../drawings-folder-options/drawings-folder-options.component';
import { DrawingTabComponent } from './drawing-tab.component';
import { OutsideClickService } from '@hcworkspace/shared/utilities/outside-click';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';

describe('DrawingTabComponent', () => {
  let component: DrawingTabComponent;
  let fixture: ComponentFixture<DrawingTabComponent>;
  let drawingsFacade: DrawingsFacade;
  let toastService: ToastService;
  let outsideClickService: OutsideClickService;
  let router: Router;
  let projectsApi: ProjectsApi;
  let filteredActiveDrawings: WritableSignal<Drawing[]>;

  beforeEach(async () => {
    filteredActiveDrawings = signal<Drawing[]>([]);

    drawingsFacade = MockService(DrawingsFacade, {
      currentActiveDrawings$: of([] as Drawing[]),
      activeDrawingsFilesAndFolders$: of([]),
      filteredActiveDrawings,
    });
    spyOnAllFunctions(drawingsFacade);

    projectsApi = MockService(ProjectsApi, {
      getFilesAndFolders: () => {},
    });

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    outsideClickService = MockService(OutsideClickService);
    spyOnAllFunctions(outsideClickService);

    router = MockService(Router);
    spyOnAllFunctions(router);

    await TestBed.configureTestingModule({
      imports: [
        MockModule(ScrollingModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        NgSelectModule,
        DevextremeTestDoublesModule,
        FormsModule,
        DrawingFullNamePipe,
        MockComponent(DrawingFilterTextComponent),
      ],
      declarations: [DrawingTabComponent, MockComponent(DrawingFolderOptionsComponent)],
      providers: [
        { provide: Router, useValue: router },
        { provide: ProjectsApi, useValue: projectsApi },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: ToastService, useValue: toastService },
        { provide: OutsideClickService, useValue: outsideClickService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
  }
  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('toggleMenu', () => {
    it('should open dropdown and then close the dropdown by calling the listener callback', () => {
      createComponent();

      const nativeElement = document.createElement('div');
      component.dropdownContent = { nativeElement };
      component.isDropdownOpen = false;
      const listener = { remove: () => {} };
      jest.spyOn(listener, 'remove');
      jest.spyOn(component, 'onCloseDrawingSelect').mockImplementation();
      (outsideClickService.listenToOutsideClick as jest.Mock).mockReturnValue(listener);

      component.toggleMenu();

      expect(component.isDropdownOpen).toBe(true);
      expect(outsideClickService.listenToOutsideClick).toHaveBeenCalled();
      const [getElement, callback] = (outsideClickService.listenToOutsideClick as jest.Mock).mock.calls[0];
      expect(getElement()).toBe(component.dropdownContent.nativeElement);

      jest.spyOn(component, 'toggleMenu');
      callback();

      expect(component.isDropdownOpen).toBe(false);
      expect(component.onCloseDrawingSelect).toHaveBeenCalled();
      expect(listener.remove).toHaveBeenCalled();
    });

    it('should keep dropdown closed when callback is called', () => {
      createComponent();

      const nativeElement = document.createElement('div');
      component.dropdownContent = { nativeElement };
      component.isDropdownOpen = false;
      const listener = { remove: () => {} };
      jest.spyOn(listener, 'remove');
      jest.spyOn(component, 'onCloseDrawingSelect');
      (outsideClickService.listenToOutsideClick as jest.Mock).mockReturnValue(listener);

      component.toggleMenu();

      expect(component.isDropdownOpen).toBe(true);
      expect(outsideClickService.listenToOutsideClick).toHaveBeenCalled();
      const [getElement, callback] = (outsideClickService.listenToOutsideClick as jest.Mock).mock.calls[0];
      expect(getElement()).toBe(component.dropdownContent.nativeElement);

      component.toggleMenu();

      expect(component.isDropdownOpen).toBe(false);
      expect(component.onCloseDrawingSelect).toHaveBeenCalled();
      expect(listener.remove).toHaveBeenCalled();

      callback();

      expect(component.isDropdownOpen).toBe(false);
      expect(component.onCloseDrawingSelect).toHaveBeenCalled();
      expect(listener.remove).toHaveBeenCalled();
    });

    it('should scroll to selected drawing if it exists among filtered drawings', fakeAsync(() => {
      const selectedDrawing = { id: 'test-drawing-id', numberText: '' } as Drawing;
      filteredActiveDrawings.set([{ id: 'another-drawing-id', numberText: '' }, selectedDrawing] as Drawing[]);

      createComponent();
      component.selectedDrawing = selectedDrawing;

      component.toggleMenu();
      fixture.detectChanges();

      const cdkVirtualScrollViewport = component.cdkVirtualScrollViewport;
      expect(cdkVirtualScrollViewport).toBeDefined();
      jest.spyOn(cdkVirtualScrollViewport, 'scrollToIndex');

      tick();
      expect(cdkVirtualScrollViewport.scrollToIndex).toHaveBeenCalledWith(1, 'smooth');
    }));

    it('should scroll to selected drawing again if current drawings change while menu is open', fakeAsync(() => {
      const selectedDrawing = { id: 'test-drawing-id', numberText: '' } as Drawing;
      const currentActiveDrawings$ = new BehaviorSubject<Drawing[]>([
        { id: 'some-drawing-id', numberText: '' },
      ] as Drawing[]);
      drawingsFacade.currentActiveDrawings$ = currentActiveDrawings$;
      filteredActiveDrawings.set([{ id: 'some-drawing-id', numberText: '' }] as Drawing[]);
      createComponent();
      component.selectedDrawing = selectedDrawing;

      component.toggleMenu();
      fixture.detectChanges();

      const cdkVirtualScrollViewport = component.cdkVirtualScrollViewport;
      expect(cdkVirtualScrollViewport).toBeDefined();
      jest.spyOn(cdkVirtualScrollViewport, 'scrollToIndex');

      tick();
      (cdkVirtualScrollViewport.scrollToIndex as jest.Mock).mockClear();

      filteredActiveDrawings.set([
        { id: 'another-drawing-id1', numberText: '' },
        { id: 'another-drawing-id-2', numberText: '' },
        selectedDrawing,
      ] as Drawing[]);
      currentActiveDrawings$.next([
        { id: 'another-drawing-id1', numberText: '' },
        { id: 'another-drawing-id-2', numberText: '' },
        selectedDrawing,
      ] as Drawing[]);
      tick();
      expect(cdkVirtualScrollViewport.scrollToIndex).toHaveBeenCalledWith(2, 'smooth');
    }));

    it('should not scroll if selected drawing is not among filtered drawings', fakeAsync(() => {
      const selectedDrawing = { id: 'test-drawing-id', numberText: '' } as Drawing;
      filteredActiveDrawings.set([{ id: 'another-drawing-id', numberText: '' }] as Drawing[]);
      createComponent();
      component.selectedDrawing = selectedDrawing;

      component.toggleMenu();
      fixture.detectChanges();

      const cdkVirtualScrollViewport = component.cdkVirtualScrollViewport;
      expect(cdkVirtualScrollViewport).toBeDefined();
      jest.spyOn(cdkVirtualScrollViewport, 'scrollToIndex');

      tick();
      expect(cdkVirtualScrollViewport.scrollToIndex).not.toHaveBeenCalled();
    }));
  });

  describe('onSelectedDrawingChanged()', () => {
    it('should emit the selectedDrawing', () => {
      createComponent();
      const selectedDrawingChangedSpy = jest.spyOn(component.selectedDrawingChanged, 'emit');
      jest.spyOn(component, 'toggleMenu');
      const expected = { id: 'id2', name: 'abc', numberText: '' } as Drawing;
      component.onSelectedDrawingChanged(expected);

      expect(selectedDrawingChangedSpy).toHaveBeenCalledWith(expected);
      expect(component.toggleMenu).toHaveBeenCalled();
    });
  });

  describe('onCloseDrawingSelect()', () => {
    it('should call showIsometricWarningToast when isMultiPageRunPanelOpen is true and Selected scale type is NoScale', fakeAsync(() => {
      createComponent();

      component.isMultiPageRunPanelOpen = true;
      component.selectedDrawing = <Drawing>{
        scale: {
          id: '10',
          scaleType: ScaleType.NoScale,
        },
        numberText: '',
      };
      jest.spyOn(component, 'showIsometricWarningToast');

      component.onCloseDrawingSelect();
      flush();
      expect(component.showIsometricWarningToast).toHaveBeenCalled();
    }));

    it('should not call showIsometricWarningToast when isMultiPageRunPanelOpen is false', fakeAsync(() => {
      createComponent();

      component.isMultiPageRunPanelOpen = false;
      component.selectedDrawing = <Drawing>{
        scale: {
          id: '10',
          scaleType: ScaleType.NoScale,
        },
        numberText: '',
      };
      jest.spyOn(component, 'showIsometricWarningToast');

      component.onCloseDrawingSelect();
      flush();
      expect(component.showIsometricWarningToast).not.toHaveBeenCalled();
    }));
  });

  it('should call serializeUrl in detachWindow mode', () => {
    createComponent();
    const detachedWindow = {} as Window;
    jest.spyOn(window, 'open').mockReturnValue(detachedWindow);

    component.detachWindow('test');

    expect(router.serializeUrl).toHaveBeenCalled();
  });

  it('should call open window and set stateOptions in detachWindow mode', () => {
    createComponent();
    const detachedWindow = {} as Window;
    const openSpy = jest.spyOn(window, 'open').mockReturnValue(detachedWindow);
    jest.spyOn(component, 'toggleMenu');

    component.detachWindow('test');

    expect(openSpy).toHaveBeenCalled();
    expect(detachedWindow['stateOptions']).toEqual({ isDetached: true, activeDrawingId: 'test' });
  });

  it('should call showIsometricWarningToast, show warning and open drawing dropdown', () => {
    createComponent();
    jest.spyOn(component, 'toggleMenu');
    component.showIsometricWarningToast();

    expect(component.toggleMenu).toHaveBeenCalled();
    expect(toastService.warning).toHaveBeenCalled();
  });
});
