import { waitForAsync, TestBed, ComponentFixture } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';

import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Input, Directive } from '@angular/core';

import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DrawingSelectComponent } from '../drawing-select/drawing-select.component';
import { StateService } from '../../application-services/state.service';
import { FormsModule } from '@angular/forms';
import { of, BehaviorSubject, EMPTY } from 'rxjs'
import { By } from '@angular/platform-browser';
import { ManageDrawingsComponent } from '../manage-drawings/manage-drawings.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { take } from 'rxjs/operators';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DrawingListComponent, FileUploadComponent, FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/shared/drawings/feature';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]'
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

describe('DrawingSelectComponent', () => {

  //let simpleDrawingSelect;
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        FormsModule,
        DevextremeTestDoublesModule,
        NgSelectModule,
        TranslocoTestingModule
      ],
      declarations: [
        DrawingSelectComponent,
        MockComponent(ManageDrawingsComponent),
        MockComponent(FileUploadComponent),
        MockComponent(DrawingListComponent),
        BusyStubDirective,
        RouterLinkTestDoubleDirective],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: DrawingsFacade, useValue: {
            convertingDrawings$: of([]),
            loaded$: of(),
            selectedId$: of(''),
            allDrawings$: of([]),
            selectedDrawing$: of(),
            selectDrawing() { },
            allDrawingScales$: of([]),
            editDrawingScale() { },
            selectedScale$: of({}),
            suggestedScale$: of({}),
            loadAllScales() { },
            selectDrawingScale() { },
            saveCalibratedDrawingScale() { }
          }
        },
        { provide: DrawingsDataAccessConfig, useValue: {} },
        {
          provide: StateService, useValue: {
            featureFlags$: of({}),
            selectedPhysicalDrawingId$: of(''),
            selectedEstimateId$: of(''),
            selectedPhysicalDrawings() { },
            physicalDrawings$: of([]),
            userId$: of(''),
            get featureScheduleItems$() { return EMPTY },
            get featureNewEstimates$() { return EMPTY }
          }
        }
      ]
    })
      .compileComponents();
  }));

  describe('Constructor', () => {
    it('Should set the selectedId to the id of a Physical Drawing in the list if one is set, even if there is a digital drawing set aswell', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedId$ = <any>of("digital-drawing");
      drawingsFacade.selectedDrawing$ = <any>of();
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'selected-drawing', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);

      stateService.selectPhysicalDrawing = (id) => ({ id: id });
      stateService.selectedPhysicalDrawingId$ = <any>of('pd1');

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      const component = fixture.componentInstance;

      const emissions = [];
      component.selectedId$.subscribe(v => emissions.push(v));
      fixture.detectChanges();

      expect(emissions).toEqual(['pd1']);
    });

    it('Should set the selectedId to the estimate id (No drawing id) if there are no digital drawings and no selected physical drawing', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedId$ = <any>of("digital-drawing");
      drawingsFacade.selectedDrawing$ = <any>of();
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.physicalDrawings$ = <any>of([]);
      stateService.selectedEstimate$ = <any>of();

      stateService.selectedPhysicalDrawingId$ = <any>of(undefined);
      stateService.selectPhysicalDrawing = (id) => ({ id: id });

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.selectedId$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual(["selected-estimate-id"]);
    });

    //changed per ticket HON-2989, user may have placed takeoff on the "no drawing" option, if this is the case and there is no physical drawing selected we need to default to "no drawing"
    it('Should set the selectedId to the No Drawing item in the list if there are no digital drawings and the selected physical drawing is not in the drawings list and the drawing list has at least 1 item', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedId$ = <any>of("digital-drawing");
      drawingsFacade.selectedDrawing$ = <any>of();
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);

      stateService.selectedPhysicalDrawingId$ = <any>of("hhhhh");
      stateService.selectPhysicalDrawing = (id) => ({ id: id });

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.selectedId$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual(["selected-estimate-id"]);
    });

    it('Should set the selectedId to the estimate id (No drawing id) if there are no digital drawings and no physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedId$ = <any>of("digital-drawing");
      drawingsFacade.selectedDrawing$ = <any>of();
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);

      stateService.selectedPhysicalDrawingId$ = <any>of("hhhhh");
      stateService.selectPhysicalDrawing = (id) => ({ id: id });

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.selectedId$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual(["selected-estimate-id"]);
    });
  });

  describe('Events', () => {
    let component: DrawingSelectComponent;
    let fixture: ComponentFixture<DrawingSelectComponent>;

    beforeEach(() => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedId$ = <any>of("digital-drawing");
      drawingsFacade.selectedDrawing$ = <any>of();
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);

      stateService.selectedPhysicalDrawingId$ = <any>of("hhhhh");
      stateService.selectPhysicalDrawing = (id) => ({ id: id });

      fixture = TestBed.createComponent(DrawingSelectComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('onUploadNewDrawing should set popupVisible to true', () => {
      component.popupVisible = false;
      component.onUploadNewDrawing();
      expect(component.popupVisible).toEqual(true);
    });

    it('onPhysicalDrawingChanged should set popupVisible to false if event is true', () => {
      component.popupVisible = true;
      component.onPhysicalDrawingChanged(true);

      expect(component.popupVisible).toEqual(false);
    });

    it('onPhysicalDrawingChanged should set not popupVisible to false if event is true', () => {
      component.popupVisible = true;
      component.onPhysicalDrawingChanged(false);

      expect(component.popupVisible).toEqual(true);
    });

    it('onDrawingChanged should set popupVisible to false if event is true', () => {
      component.popupVisible = true;
      component.onDrawingChanged(true);

      expect(component.popupVisible).toEqual(false);
    });

    it('onDrawingChanged should set not popupVisible to false if event is true', () => {
      component.popupVisible = true;
      component.onDrawingChanged(false);

      expect(component.popupVisible).toEqual(true);
    });
  });

  describe('File Upload', () => {
    let component: DrawingSelectComponent;
    let fixture: ComponentFixture<DrawingSelectComponent>;
    let drawingsFacade: DrawingsFacade;
    let stateService: StateService;

    beforeEach(() => {
      drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedId$ = <any>of("digital-drawing");
      drawingsFacade.selectedDrawing$ = <any>of();
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();
      drawingsFacade.convertDrawing = <any>of();

      stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);
      stateService.clearSession = <any>of();

      stateService.selectedPhysicalDrawingId$ = <any>of("hhhhh");
      stateService.selectPhysicalDrawing = (id) => ({ id: id });

      fixture = TestBed.createComponent(DrawingSelectComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('fileUploadComplete should call convertDrawing', () => {
      const event = { response: {}, file: {} } as FileUploadedEvent<{ convertId: string }>;
      const convertSpy = spyOn(drawingsFacade, "convertDrawing");
      component.selectedEstimate = { id: 'estimate-1' };
      component.fileUploadComplete(event);
      expect(convertSpy).toHaveBeenCalled();
    });

    it('fileUploadError should call clearSession if httpStatus is 401', () => {
      const event = { httpStatus: 401 } as FileUploadErrorEvent;
      const sessionSpy = spyOn(stateService, "clearSession");
      component.fileUploadError(event);
      expect(sessionSpy).toHaveBeenCalled();
    });

    it('fileUploadError should not call clearSession if httpStatus is not 401', () => {
      const event = { httpStatus: 400 } as FileUploadErrorEvent;
      const sessionSpy = spyOn(stateService, "clearSession");
      component.fileUploadError(event);
      expect(sessionSpy).not.toHaveBeenCalled();
    });
  });

  describe('Misc', () => {
    let component: DrawingSelectComponent;
    let fixture: ComponentFixture<DrawingSelectComponent>;
    let stateService: StateService;
    let drawingsFacade: DrawingsFacade;

    beforeEach(() => {
      drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedId$ = <any>of("digital-drawing");
      drawingsFacade.selectedDrawing$ = <any>of();
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);
      stateService.accessToken$ = <any>of();

      stateService.selectedPhysicalDrawingId$ = <any>of("hhhhh");
      stateService.selectPhysicalDrawing = (id) => ({ id: id });

      fixture = TestBed.createComponent(DrawingSelectComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('uploadUrl should not be null', () => {
      expect(component.uploadUrl).not.toBeNull();
    });

    it('drawings$ should not be null', () => {
      expect(component.drawings$).not.toBeNull();
    });

    it('headers$ should not be null', () => {
      expect(component.headers$).not.toBeNull();
    });

    it('headers$ should return an auth token containing string', () => {
      stateService.accessToken$ = <any>of(["string"]);
      fixture.detectChanges();

      const emissions = [];
      component.headers$.subscribe(v => emissions.push(v));
      expect(emissions[0]["Authorization"]).toContain("string");
    });
  });

  describe('NgOnInit', () => {

    it('sortedDrawings$ should emit sorted list of drawings when subscribed to', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isDigitalDrawing: true }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);
      stateService.selectPhysicalDrawing = (id) => ({ id: id });

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.sortedDrawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([[{ id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }, { id: 'drawing-1', order: 2, isDigitalDrawing: true }]]);
    });

    it('physicalDrawings$ add a "No drawing" as the last drawing and then should emit a list of physical drawings, if there are physical drawings associated with the estimate', async () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawingId$ = <any>of(undefined);
      stateService.selectPhysicalDrawing = (id) => undefined;

      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      await fixture.whenStable();

      const component = fixture.componentInstance;

      const emissions = [];

      component.physicalDrawings$.pipe(take(1)).subscribe(v => {
        emissions.push(v);
      });

      expect(emissions).toEqual([[
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' },
        { id: 'selected-estimate-id', name: 'No drawing' }
      ]]);
    });

    it('physicalDrawings$ use an existing "No Drawing" drawing at the end if available', async () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawingId$ = <any>of(undefined);
      stateService.selectPhysicalDrawing = (id) => undefined;

      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'selected-estimate-id', name: 'No drawing' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      await fixture.whenStable();

      const component = fixture.componentInstance;

      const emissions = [];

      component.physicalDrawings$.pipe(take(1)).subscribe(v => {
        emissions.push(v);
      });

      expect(emissions).toEqual([[
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' },
        { id: 'selected-estimate-id', name: 'No drawing' }
      ]]);
    });

    it('physicalDrawings$ should select the 1st item if nothing has been selected and there are physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawingId$ = <any>of(undefined);
      stateService.selectPhysicalDrawing = jasmine.createSpy('selectPhysicalDrawing');

      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      expect(stateService.selectPhysicalDrawing).toHaveBeenCalledWith('pd1');
    });

    it('physicalDrawings$ should not call selectPhysicalDrawings, if one has already being selected', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawingId$ = <any>of('selected-drawing');
      stateService.selectPhysicalDrawing = jasmine.createSpy('selectPhysicalDrawing');

      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      expect(stateService.selectPhysicalDrawing).not.toHaveBeenCalled();
    });

    it('physicalDrawings$ should emit a list of physical drawings, if there are physical drawings associated with the estimate, including a no drawing item as the last item', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawing$ = <any>of({});
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });
      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emissions = [];
      component.physicalDrawings$.subscribe(v => {
        emissions.push(v);
      });

      expect(emissions).toEqual([[
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' },
        { id: 'selected-estimate-id', name: 'No drawing' }
      ]]);
    });

    it('physicalDrawings$ should emit an empty list, if there are no physical drawings associated with the estimate', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawing$ = <any>of({});
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });
      stateService.physicalDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emissions = [];
      component.physicalDrawings$.subscribe(v => {
        emissions.push(v);
      });

      expect(emissions).toEqual([[]]);
    });

    it('hasPhysicalDrawings$ should emit true, if there are physical drawings associated with the estimate', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawing$ = <any>of({});

      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });
      const fixture = TestBed.createComponent(DrawingSelectComponent)
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emissions = [];
      component.hasPhysicalDrawings$.subscribe(v => {
        emissions.push(v);
      });

      expect(emissions).toEqual([true]);
    });

    it('hasPhysicalDrawings$ should emit false, if there are no physical drawings associated with the estimate', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawing$ = <any>of({});
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });
      stateService.physicalDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emissions = [];
      component.hasPhysicalDrawings$.subscribe(v => {
        emissions.push(v);
      });

      expect(emissions).toEqual([false]);
    });

    it('sortedDigitalDrawings$ should exclude drawings with no physical drawing attached', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isDigitalDrawing: true }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }, { id: 'no drawing', order: 3, isDigitalDrawing: false }]);
      drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });
      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.sortedDigitalDrawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([[{ id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }, { id: 'drawing-1', order: 2, isDigitalDrawing: true }]]);
    });

    it('should select the first drawing on init', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = of(null);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.componentInstance.showUploadDrawing = true;
      fixture.detectChanges();

      expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('drawing-2');
    });

    it('should set popupVisible to false if currently set to true', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = of(null);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      const component = fixture.componentInstance;
      component.popupVisible = true;
      component.showUploadDrawing = true;
      fixture.detectChanges();

      expect(component.popupVisible).toEqual(false);
    });

    it('should invert hasLoaded', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = of(null);

      drawingsFacade.loaded$ = <any>of([false]);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.loadDrawingsBusy$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([false]);
    });

    it('should combine allDrawings and convertingDrawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2 }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>of([{ id: 'drawing-4', order: 4 }]);
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = of(null);

      drawingsFacade.loaded$ = <any>of([false]);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = <any>of([]);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      const emissions = [];
      component.drawings$.subscribe(v => emissions.push(v));

      expect(emissions[0].length).toEqual(4);
    });

    it('should not select the first drawing on init when one is already selected', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-1', order: 2, isDigitalDrawing: true }, { id: 'drawing-2', order: 0, isDigitalDrawing: true }, { id: 'drawing-3', order: 1, isDigitalDrawing: true }]);
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = <any>of({ id: 'drawing-1', order: 2 });

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawing$ = <any>of({});
      stateService.physicalDrawings$ = <any>of([]);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();

      expect(drawingsFacade.selectDrawing).not.toHaveBeenCalled();
    });
  });

  describe('Show physical drawings Drop Down list', () => {
    it('Should show physical drawings Drop Down list if there are physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of();
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawingId$ = <any>of(null);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();

      const physicalDrawingSelect = fixture.debugElement.query(By.css('#physicalDrawingSelect'));
      expect(physicalDrawingSelect).toBeTruthy();
    });

    it('Should NOT show physical drawings Drop Down if there are no physical drawings', async () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of();
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawingId$ = <any>of();
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      stateService.physicalDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();
      await fixture.whenStable();

      const physicalDrawingSelect = fixture.debugElement.query(By.css('#physicalDrawingSelect'));
      expect(physicalDrawingSelect).toBeFalsy();
    });

    it('Should show Digital drawings list if there are no physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of();
      drawingsFacade.selectedDrawing$ = <any>of();

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectedPhysicalDrawingId$ = <any>of();
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      stateService.physicalDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();

      const physicalDrawingSelect = fixture.debugElement.query(By.css('#drawingSelect'));
      expect(physicalDrawingSelect).toBeTruthy();
    });

    it('Should NOT show Digital drawings list if there are physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.selectedDrawing$ = <any>of({});

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });
      stateService.physicalDrawings$ = <any>of([
        { id: 'pd1', name: 'physical drawing-1', code: '123456' },
        { id: 'pd2', name: 'physical drawing-2', code: '7891234' },
        { id: 'pd3', name: 'physical drawing-3', code: '456784112' }
      ]);
      stateService.selectedPhysicalDrawing$ = <any>of();

      const fixture = TestBed.createComponent(DrawingSelectComponent)
      fixture.detectChanges();

      const physicalDrawingSelect = fixture.debugElement.query(By.css('#drawingSelect'));
      expect(physicalDrawingSelect).toBeFalsy();
    });
  });

  describe('Show manage drawing option', () => {
    it('should display a manage drawings option when flagged to manageDrawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of({});
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = <any>of({});

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = of();
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      //let select = fixture.debugElement.query(By.css("#drawingSelect")).injector.get(NgSelectComponent);
      const select = fixture.debugElement.query(By.directive(NgSelectComponent)).injector.get(NgSelectComponent);
      select.open();

      component.manageDrawings = false;

      // Assert
      const manageDrawingsOption = fixture.debugElement.query(By.css("[data-test='manage-drawings-option']"));
      expect(manageDrawingsOption).toBeFalsy();
    });

    it('should display the manage drawing list when the manage drawing option has been clicked', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of({});
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = <any>of({});

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = of();
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });
      const fixture = TestBed.createComponent(DrawingSelectComponent);
      const component = fixture.componentInstance;

      component.manageDrawings = true;
      fixture.detectChanges();

      const select = fixture.debugElement.query(By.directive(NgSelectComponent)).injector.get(NgSelectComponent);
      select.open();

      const manageDrawingsOption = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-option']");
      manageDrawingsOption.click();
      fixture.detectChanges();

      // Assert
      const manageDrawings = fixture.debugElement.query(By.css('mep-manage-drawings'));
      expect(manageDrawings).toBeTruthy();
    });

    it('should NOT display the manage drawing list when the popup is closed on focus lost', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of();
      stateService.selectedEstimate$ = <any>of();

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ id: 'no-drawing', isDigitalDrawing: false }]);
      drawingsFacade.selectedDrawing$ = <any>of(null);
      stateService.selectPhysicalDrawing = (id) => ({ id: 'id' });

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.componentInstance.showManageDrawings$.next(true);
      fixture.detectChanges();

      // Act
      const manageDrawingsPopup = fixture.debugElement.nativeElement.querySelector("[data-test='manage-drawings-popup']");
      manageDrawingsPopup.dispatchEvent(new Event('onHidden')); // Event that dxpop fires on focus lost
      fixture.detectChanges();

      // Assert
      const manageDrawings = fixture.debugElement.query(By.css('mep-manage-drawings'));
      expect(manageDrawings).toBeFalsy();
    });

    it('should dispatch an action to save the updated estimate when savePhysicalDrawings is called', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of();
      stateService.saveEstimate = jasmine.createSpy('saveEstimate');
      stateService.selectedEstimate$ = <any>of({ id: 'estimate-id' });

      const featureScheduleItems = false;
      spyOnProperty(stateService, 'featureScheduleItems$').and.returnValue(of(featureScheduleItems));
      const isNewEstimatesFeatureEnabled = false;
      spyOnProperty(stateService, 'featureNewEstimates$').and.returnValue(of(isNewEstimatesFeatureEnabled));

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.detectChanges();
      const subject = fixture.componentInstance;
      // Act
      subject.savePhysicalDrawings([{ id: 'drawing-id' }]);

      // Assert
      expect(stateService.saveEstimate).toHaveBeenCalledWith({ id: 'estimate-id', physicalDrawings: [{ id: 'drawing-id' }] }, featureScheduleItems, isNewEstimatesFeatureEnabled);
    });

    it('should close the manage drawings dialog when closePhysicalDrawings is called', () => {
      // Arrange
      const stateService: StateService = TestBed.inject(StateService);
      stateService.physicalDrawings$ = of();
      stateService.selectedEstimate$ = <any>of();

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of(<any>[{ id: 'no-drawing', isDigitalDrawing: false }]);
      drawingsFacade.selectedDrawing$ = <any>of(null);

      const fixture = TestBed.createComponent(DrawingSelectComponent);
      fixture.componentInstance.showManageDrawings$.next(true);
      fixture.detectChanges();
      const subject = fixture.componentInstance;

      // Act
      subject.closePhysicalDrawings();

      // Assert
      fixture.componentInstance.showManageDrawings$.pipe(take(1)).subscribe(v => expect(v).toEqual(false));
    });
  });

  describe('Show upload drawing option', () => {
    it('should only show the upload drawing option when there are existing drawings uploaded', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);

      const allDrawingsSubject = new BehaviorSubject(<any>[{ isDigitalDrawing: false }]);
      drawingsFacade.allDrawings$ = allDrawingsSubject.asObservable();
      drawingsFacade.selectDrawing = jasmine.createSpy('selectDrawing');
      drawingsFacade.selectedDrawing$ = <any>of({});

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');
      stateService.selectedEstimate$ = <any>of();
      stateService.physicalDrawings$ = of();

      const fixture = TestBed.createComponent(DrawingSelectComponent);

      fixture.componentInstance.showUploadDrawing = true;
      fixture.detectChanges();

      const select = fixture.debugElement.query(By.css("#drawingSelect")).injector.get(NgSelectComponent);
      select.open();

      expect(fixture.debugElement.query(By.css("#upload-drawing"))).toBeFalsy();

      allDrawingsSubject.next([{ isDigitalDrawing: true }]);

      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css("#upload-drawing"))).toBeTruthy();
    });
  });
});
