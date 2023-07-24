import { ScrollingModule } from '@angular/cdk/scrolling';
import { ComponentFixture, fakeAsync, flush, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NOT_SET_SCALE_ID, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingListComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { ConnectFileOrFolderItem, Drawing, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingFolderOptionsComponent } from '../drawings-folder-options/drawings-folder-options.component';
import { DrawingTabComponent } from './drawing-tab.component';
import { DropdownUtilitiesService } from './dropdown-utilities.service';

describe('DrawingTabComponent', () => {
  let component: DrawingTabComponent;
  let fixture: ComponentFixture<DrawingTabComponent>;
  let drawingsFacade: DrawingsFacade;
  let toastService: ToastService;
  let dropdownUtilitiesService: DropdownUtilitiesService;

  const routerStub: Router = <any>{
    serializeUrl() {
      return of();
    },
    createUrlTree() {},
  };
  beforeEach(waitForAsync(() => {
    drawingsFacade = MockService(DrawingsFacade);
    toastService = MockService(ToastService);
    dropdownUtilitiesService = MockService(DropdownUtilitiesService);
    spyOnAllFunctions(drawingsFacade);
    spyOnAllFunctions(toastService);
    spyOnAllFunctions(dropdownUtilitiesService);

    TestBed.configureTestingModule({
      imports: [
        MockModule(ScrollingModule),
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        NgSelectModule,
        DevextremeTestDoublesModule,
        FormsModule,
      ],
      declarations: [
        DrawingTabComponent,
        MockComponent(DrawingListComponent),
        MockComponent(DrawingFolderOptionsComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Router, useFactory: () => routerStub },
        {
          provide: StateService,
          useValue: {
            clearSession() {},
            enableOrganizeDrawings$: of(true),
            getFilesAndFolders() {},
          },
        },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: ToastService, useValue: toastService },
        { provide: DropdownUtilitiesService, useValue: dropdownUtilitiesService },
      ],
    }).compileComponents();
  }));

  function createComponent() {
    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }
  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('currentFilteredDrawingsWithScale', () => {
    it('should return unfiltered list with drawings scales', (done) => {
      drawingsFacade.currentDrawings$ = of(<Drawing[]>[
        { name: 'Drawing1', id: 'drawing-id-1', scale: <Scale>{ name: 'Scale1' } },
        { name: 'Drawing2', id: 'drawing-id-2', scale: <Scale>{ name: 'Scale2' } },
        { name: 'Drawing3', id: 'drawing-id-3', scale: <Scale>{ name: 'Scale1' } },
      ]);
      drawingsFacade.allScales$ = of(<Scale[]>[]);
      drawingsFacade.drawingsListFilterText$ = of('');
      createComponent();

      component.currentFilteredDrawingsWithScale$.subscribe((drawings) => {
        expect(drawings.length).toBe(3);
        expect(drawings[0].name).toBe('Drawing1');
        expect(drawings[1].name).toBe('Drawing2');
        expect(drawings[2].name).toBe('Drawing3');
        done();
      });
    });

    it('should return filtered list with drawings scales', (done) => {
      drawingsFacade.currentDrawings$ = of(<Drawing[]>[
        { name: 'Drawing1', id: 'drawing-id-1', scale: <Scale>{ name: 'Scale1' } },
        { name: 'Drawing2', id: 'drawing-id-2', scale: <Scale>{ name: 'Scale2' } },
        { name: 'Drawing3', id: 'drawing-id-3', scale: <Scale>{ name: 'Scale1' } },
      ]);
      drawingsFacade.allScales$ = of(<Scale[]>[]);
      drawingsFacade.drawingsListFilterText$ = of('2');
      createComponent();

      component.currentFilteredDrawingsWithScale$.subscribe((drawings) => {
        expect(drawings.length).toBe(1);
        expect(drawings[0].name).toBe('Drawing2');
        done();
      });
    });

    it('should return unfiltered list with old scales', (done) => {
      drawingsFacade.currentDrawings$ = of(<Drawing[]>[
        { name: 'Drawing1', id: 'drawing-id-1', scaleId: 'scale-id-1' },
        { name: 'Drawing2', id: 'drawing-id-2', scaleId: 'scale-id-2' },
        { name: 'Drawing3', id: 'drawing-id-3', scaleId: 'scale-id-3' },
      ]);
      drawingsFacade.allScales$ = of(<Scale[]>[
        { name: 'Scale1', id: 'scale-id-1' },
        { name: 'Scale2', id: 'scale-id-2' },
        { name: 'Scale3', id: 'scale-id-3' },
      ]);
      drawingsFacade.drawingsListFilterText$ = of('');
      createComponent();

      component.currentFilteredDrawingsWithScale$.subscribe((drawings) => {
        expect(drawings.length).toBe(3);
        expect(drawings[0].name).toBe('Drawing1');
        expect(drawings[0].scale.name).toBe('Scale1');
        expect(drawings[1].name).toBe('Drawing2');
        expect(drawings[1].scale.name).toBe('Scale2');
        expect(drawings[2].name).toBe('Drawing3');
        expect(drawings[2].scale.name).toBe('Scale3');
        done();
      });
    });

    it('should return unfiltered list with not set scales', (done) => {
      drawingsFacade.currentDrawings$ = of(<Drawing[]>[
        { name: 'Drawing1', id: 'drawing-id-1', scaleId: NOT_SET_SCALE_ID },
        { name: 'Drawing2', id: 'drawing-id-2', scaleId: NOT_SET_SCALE_ID },
        { name: 'Drawing3', id: 'drawing-id-3', scaleId: NOT_SET_SCALE_ID },
      ]);
      drawingsFacade.allScales$ = of(<Scale[]>[
        { name: 'Scale1', id: 'scale-id-1' },
        { name: 'Scale2', id: 'scale-id-2' },
        { name: 'Scale3', id: 'scale-id-3' },
      ]);
      drawingsFacade.drawingsListFilterText$ = of('');
      createComponent();

      component.currentFilteredDrawingsWithScale$.subscribe((drawings) => {
        expect(drawings.length).toBe(3);
        expect(drawings[0].name).toBe('Drawing1');
        expect(drawings[0].scale).not.toBeDefined();
        expect(drawings[1].name).toBe('Drawing2');
        expect(drawings[1].scale).not.toBeDefined();
        expect(drawings[2].name).toBe('Drawing3');
        expect(drawings[2].scale).not.toBeDefined();
        done();
      });
    });
  });

  describe('toggleMenu', () => {
    it('should open dropdown and then close the dropdown by calling the listener callback', () => {
      createComponent();

      const nativeElement = document.createElement('div');
      component.dropdownContent = { nativeElement };
      component.isDropdownOpen = false;
      const listener = { remove: () => {} };
      spyOn(listener, 'remove');
      spyOn(component, 'onCloseDrawingSelect');
      (dropdownUtilitiesService.listenToOutsideClick as jasmine.Spy).and.returnValue(listener);

      component.toggleMenu();

      expect(component.isDropdownOpen).toBe(true);
      expect(dropdownUtilitiesService.listenToOutsideClick).toHaveBeenCalled();
      const [getElement, callback] = (dropdownUtilitiesService.listenToOutsideClick as jasmine.Spy).calls.argsFor(0);
      expect(getElement()).toBe(component.dropdownContent.nativeElement);

      spyOn(component, 'toggleMenu').and.callThrough();
      callback();

      expect(component.isDropdownOpen).toBe(false);
      expect(component.toggleMenu).toHaveBeenCalled();
      expect(component.onCloseDrawingSelect).toHaveBeenCalled();
      expect(listener.remove).toHaveBeenCalled();
    });
  });

  describe('onSelectedDrawingChanged()', () => {
    it('should emit the selectedDrawing', () => {
      createComponent();
      const selectedDrawingChangedSpy = spyOn(component.selectedDrawingChanged, 'emit');
      spyOn(component, 'toggleMenu');
      const expected = { id: 'id2', name: 'abc' };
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
      };
      spyOn(component, 'showIsometricWarningToast');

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
      };
      spyOn(component, 'showIsometricWarningToast');

      component.onCloseDrawingSelect();
      flush();
      expect(component.showIsometricWarningToast).not.toHaveBeenCalled();
    }));
  });

  it('should call serializeUrl in detachWindow mode', () => {
    createComponent();
    let router: Router;
    router = TestBed.inject(Router);
    const serializeUrlSpy = spyOn(router, 'serializeUrl');
    const detachedWindow = {} as Window;
    spyOn(window, 'open').and.returnValue(detachedWindow);

    component.detachWindow('test');

    expect(serializeUrlSpy).toHaveBeenCalled();
  });

  it('should call open window and set stateOptions in detachWindow mode', () => {
    createComponent();
    let router: Router;
    router = TestBed.inject(Router);
    spyOn(router, 'serializeUrl');
    const detachedWindow = {} as Window;
    const openSpy = spyOn(window, 'open').and.returnValue(detachedWindow);
    spyOn(component, 'toggleMenu');

    component.detachWindow('test');

    expect(openSpy).toHaveBeenCalled();
    expect(detachedWindow['stateOptions']).toEqual({ isDetached: true, activeDrawingId: 'test' });
  });

  describe('handleDrawingSearch', () => {
    it('should call setDrawingsListFilterText from DrawingFacade with the inserted text', () => {
      createComponent();
      const text = 'testText';

      component.handleDrawingSearch(text);

      expect(drawingsFacade.setDrawingsListFilterText).toHaveBeenCalledOnceWith('testText');
    });
  });

  describe('clearDrawingSearch', () => {
    it('should call setDrawingsListFilterText from DrawingFacade with empty string for text', () => {
      createComponent();

      component.clearDrawingSearch();

      expect(drawingsFacade.setDrawingsListFilterText).toHaveBeenCalledOnceWith('');
    });
  });

  it('should call showIsometricWarningToast, show warning and open drawing dropdown', () => {
    createComponent();
    spyOn(component, 'toggleMenu');
    component.showIsometricWarningToast();

    expect(component.toggleMenu).toHaveBeenCalled();
    expect(toastService.warning).toHaveBeenCalled();
  });
});
