import { ComponentFixture, fakeAsync, flush, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingListComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingTabComponent } from './drawing-tab.component';

describe('DrawingTabComponent', () => {
  let component: DrawingTabComponent;
  let fixture: ComponentFixture<DrawingTabComponent>;
  const routerStub: Router = <any>{
    serializeUrl() {
      return of();
    },
    createUrlTree() {},
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        NgSelectModule,
        DevextremeTestDoublesModule,
        FormsModule,
      ],
      declarations: [DrawingTabComponent, MockComponent(DrawingListComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Router, useFactory: () => routerStub },
        {
          provide: StateService,
          useValue: {
            enableDetachedWindows$: of(false),
            clearSession() {},
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onSelectedDrawingChanged()', () => {
    it('should emit the selectedDrawing if it is in the filtered list of drawings', () => {
      component.drawingsAndScales = <any>[
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
        { id: 'id3', name: 'def' },
      ];

      const selectedDrawingChangedSpy = spyOn(component.selectedDrawingChanged, 'emit');
      const expected = { id: 'id2', name: 'abc' };
      component.onSelectedDrawingChanged(expected);

      expect(selectedDrawingChangedSpy).toHaveBeenCalledWith(expected);
    });

    it('should NOT emit the selectedDrawing if it is not in the filtered list of drawings', () => {
      component.drawingsAndScales = <any>[
        { id: 'id1', name: 'ABC' },
        { id: 'id2', name: 'abc' },
        { id: 'id3', name: 'def' },
      ];

      const selectedDrawingChangedSpy = spyOn(component.selectedDrawingChanged, 'emit');
      const expected = { id: 'notadrawing', name: 'not a drawing' };
      component.onSelectedDrawingChanged(expected);

      expect(selectedDrawingChangedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onCloseDrawingSelect()', () => {
    it('should detect if the drawing list is being filtered and clear the search text', () => {
      const clearSpy = spyOn(component, 'clearDrawingSearch');
      component.drawingSearchText = 'hamburger';

      component.onCloseDrawingSelect();

      expect(clearSpy).toHaveBeenCalled();
    });

    it('should call showIsometricWarningToast when isMultiPageRunPanelOpen is true and Selected scale type is NoScale', fakeAsync(() => {
      component.isMultiPageRunPanelOpen = true;
      component.selectedDrawing = {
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

    it('should Close DrawingSelect when isMultiPageRunPanelOpen is false', fakeAsync(() => {
      component.isMultiPageRunPanelOpen = false;
      component.selectedDrawing = {
        scale: {
          id: '10',
          scaleType: ScaleType.NoScale,
        },
      };
      spyOn(component.drawingsSelect, 'close');

      component.onCloseDrawingSelect();
      flush();
      expect(component.drawingsSelect.close).toHaveBeenCalled();
    }));

    it('should not be focused on input anymore after select a drawing from dropdown', () => {
      const blurSpy = spyOn(component.drawingsSelect, 'blur');

      component.onCloseDrawingSelect();

      expect(blurSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('should call serializeUrl in detachWindow mode', () => {
    let router: Router;
    router = TestBed.inject(Router);
    const serializeUrlSpy = spyOn(router, 'serializeUrl');
    const detachedWindow = {} as Window;
    spyOn(window, 'open').and.returnValue(detachedWindow);

    component.detachWindow('test');

    expect(serializeUrlSpy).toHaveBeenCalled();
  });

  it('should call open window and set stateOptions in detachWindow mode', () => {
    let router: Router;
    router = TestBed.inject(Router);
    spyOn(router, 'serializeUrl');
    const detachedWindow = {} as Window;
    const openSpy = spyOn(window, 'open').and.returnValue(detachedWindow);

    component.detachWindow('test');

    expect(openSpy).toHaveBeenCalled();
    expect(detachedWindow['stateOptions']).toEqual({ isDetached: true, activeDrawingId: 'test' });
  });

  it('handleDrawingSearch() should set and emit the search text', () => {
    component.drawingSearchText = '';
    const searchSpy = spyOn(component.drawingSearchChanged, 'emit');
    const expected = 'search123';

    component.handleDrawingSearch(expected);

    expect(component.drawingSearchText).toEqual(expected);
    expect(searchSpy).toHaveBeenCalledWith(expected);
  });

  it('clearDrawingSearch() should set and emit empty string as the search text', () => {
    component.drawingSearchText = 'search123';
    const searchSpy = spyOn(component.drawingSearchChanged, 'emit');
    const expected = '';

    component.clearDrawingSearch();

    expect(component.drawingSearchText).toEqual(expected);
    expect(searchSpy).toHaveBeenCalledWith(expected);
  });

  it('should load new tab button if detached window feature flag is turned on', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.enableDetachedWindows$ = of(true);

    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.drawing-option-newTab'))).toBeDefined();
  });

  it('should not load new tab button if detachedMode is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.enableDetachedWindows$ = of(true);

    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    component.detachedMode = true;
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.drawing-option-newTab'))).toBeFalsy();
  });

  it('should not load new tab button if detached window feature flag is turned off', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.enableDetachedWindows$ = of(false);

    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.drawing-option-newTab'))).toBeFalsy();
  });

  it('should call showIsometricWarningToast and open drawing dropdown', () => {
    spyOn(component.drawingsSelect, 'open');
    component.showIsometricWarningToast();

    expect(component.drawingsSelect.open).toHaveBeenCalled();
  });

  it('should call openDrawingSelector', () => {
    spyOn(component.drawingsSelect, 'open');
    component.isDisabled = false;
    component.openDrawingSelector();

    expect(component.drawingsSelect.open).toHaveBeenCalled();
  });

  it('should call closeDrawingSelector', () => {
    spyOn(component.drawingsSelect, 'close');
    component.isDisabled = false;
    component.closeDrawingSelector();

    expect(component.drawingsSelect.close).toHaveBeenCalled();
  });
});
