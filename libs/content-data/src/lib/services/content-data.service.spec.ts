import { GridColumn } from './../models/grid-column.model';
import { TestBed } from '@angular/core/testing';
import { ContentDataService } from './content-data.service';
import { TicksheetService, TakeoffFacade } from '@hcworkspace/persist';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { of } from 'rxjs';
import { FittingDataFilter } from '@hcworkspace/content-data';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { DrawingsFacade } from '@hcworkspace/drawings';

describe('ContentDataService', () => {
  let ticksheetServiceStub: TicksheetService;
  let luckinsSearchServiceStub: LuckinsSearchService;
  let logsFacadeStub: LogsFacade;
  let contentDataStateServiceStub: StateService;
  let takeoffFacadeStub: TakeoffFacade;
  let drawingsFacadeStub: DrawingsFacade;

  const dataFilter: FittingDataFilter = {
    searchWords: 'test',
    startRecordIndex: 0,
    productDisciplineID: 3,
    recordCount: 100,
    unitsOriginID: 8,
    manufacturerID: 888
  };

  beforeEach(() => {
    logsFacadeStub = <any>{
      saveLog() {
        return of();
      }
    };

    contentDataStateServiceStub = <any>{
      isUkLicense$: of()
    };

    ticksheetServiceStub = <any>{
      getContentData() {
        return of();
      },
      addBDItem() {},
      getColumns() {
        return of();
      }
    };

    luckinsSearchServiceStub = <any>{
      getContentData() {
        return of();
      },
      getColumns() {
        return of();
      }
    };

    takeoffFacadeStub = <any> {
      get loaded$() {return;},
      get allTakeoff$() {return;},
      get isTicksheetCollapsed$() {return;}
    };

    drawingsFacadeStub = <any> {
      get activeDrawingScale$() {return;},
      get isDigitalDrawing$() {return;}
    };



    TestBed.configureTestingModule({
      providers: [
        ContentDataService,
        { provide: LogsFacade, useValue: logsFacadeStub },
        { provide: TicksheetService, useValue: ticksheetServiceStub },
        { provide: LuckinsSearchService, useValue: luckinsSearchServiceStub },
        { provide: StateService, useValue: contentDataStateServiceStub }
        { provide: LogsFacade, useValue: logsFacadeStub},
        { provide: LuckinsSearchService, useValue: ticksheetServiceStub },
        { provide: TicksheetService, useValue: luckinsSearchServiceStub },
        { provide: StateService, useValue: contentDataStateServiceStub },
        { provide: TakeoffFacade, useValue: takeoffFacadeStub}, 
        { provide: DrawingsFacade, useValue: drawingsFacadeStub}, 
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    expect(service).toBeTruthy();
  });

  it('should getDataContent() from TicksheetService when NOT using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ticksheetService = TestBed.get(TicksheetService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(false);

    const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData');
    const emits = [];

    service.getContentData(dataFilter).subscribe(() => {
      emits.push(true);
      expect(ticksheetServiceSpy).toHaveBeenCalled();
    });

    expect(emits.length).toBe(1);
  });

  it('should getDataContent() from LuckinsSearchService when using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsSearch = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsSearch, 'getContentData');
    const emits = [];
    service.getContentData(dataFilter).subscribe(() => {
      emits.push(true);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits.length).toBe(1);
  });

  it('should getGridColumns() from LuckinsSearchService when using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsService = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsService, 'getColumns').and.returnValue(
      of([{ caption: 'col1', dataField: 'field1' }, { caption: 'col2', dataField: 'field2' }])
    );

    let columns: GridColumn[] = [];

    service.getGridColumns().subscribe(c => (columns = c));

    expect(luckinsSearchSpy).toHaveBeenCalledTimes(1);
    expect(columns.length).toBe(2);
  });

  it('should getGridColumns() from TicksheetService when using a non-UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsService = TestBed.get(LuckinsSearchService);
    const ticksheetService = TestBed.get(TicksheetService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(false);

    const luckinsSearchSpy = spyOn(luckinsService, 'getColumns');
    const ticksheetServiceSpy = spyOn(ticksheetService, 'getColumns').and.returnValue(
      of([{ caption: 'MyColumn', dataField: 'MyFieldData' }])
    );

    let columns: GridColumn[] = [];

    service.getGridColumns().subscribe(c => (columns = c));

    expect(luckinsSearchSpy).toHaveBeenCalledTimes(0);
    expect(ticksheetServiceSpy).toHaveBeenCalledTimes(1);
    expect(columns.length).toBe(1);
  });
  it('should show takeoff instructions when conditions true', () => {

    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    takeoffFacade.loaded$ = of(true);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of( { id: 'a' }) ;

    const service: ContentDataService = TestBed.get(ContentDataService);

    const emits = [];
    service.showTakeoffInstructions$().subscribe(  (result) => {
      emits.push(result);
    });

    expect(emits[0]).toBe(true);

  });


  it('should not show takeoff instructions when conditions false', () => {

    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    takeoffFacade.loaded$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of( { id: 'a' }) ;

    const service: ContentDataService = TestBed.get(ContentDataService);

    const emits = [];
    service.showTakeoffInstructions$().subscribe(  (result) => {
      emits.push(result);
    });

    expect(emits[0]).toBe(false);

  });


  it('should show scale instructions when conditions true', () => {

    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    takeoffFacade.isTicksheetCollapsed$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of( null) ;
    drawingFacade.isDigitalDrawing$ = of(true);

    const service: ContentDataService = TestBed.get(ContentDataService);

    const emits = [];
    service.showScaleInstructions$(true).subscribe(  (result) => {
      emits.push(result);
    });

    expect(emits[0]).toBe(true);

  });


  it('should not show scale instructions when conditions false', () => {

    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    takeoffFacade.isTicksheetCollapsed$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of( null) ;
    drawingFacade.isDigitalDrawing$ = of(false);

    const service: ContentDataService = TestBed.get(ContentDataService);

    const emits = [];
    service.showScaleInstructions$(true).subscribe(  (result) => {
      emits.push(result);
    });


    expect(emits[0]).toBe(false);

  });

});
