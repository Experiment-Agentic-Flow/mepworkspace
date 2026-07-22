import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Breakdown, CloseoutFacade, SignedDecimalPipe } from '@hcworkspace/hcui/closeout/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { BreakdrawingComponent } from './breakdrawing.component';
import { MockService } from 'ng-mocks';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

describe('BreakdrawingComponent', () => {
  let component: BreakdrawingComponent;
  let fixture: ComponentFixture<BreakdrawingComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let drawingsApi: DrawingsApi;

  const dummyBreakdown = {
    id: '7',
    name: 'dummyBreak',
    initialHours: 0,
    factor: 0,
    adjHours: 0,
    globalAdjHours: 0,
    globalAdjHoursDisplay: '',
    totalHours: 0,
    adjHoursDisplay: '+1.000',
  };

  const dummyPayload = {
    id: '1',
    estimateId: 'estimateId',
    selectedBreakdown: null,
    globalFactors: [],
    systemBreakdowns: [],
    drawingBreakdowns: [dummyBreakdown],
    wbsBreakdowns: [],
    unfactoredLaborHours: 0,
    totalLaborFactor: 0,
    totalLaborHours: 0,
  };

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.breakdown$ = of(dummyPayload);

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      selectedEstimatePhysicalDrawings$: of([
        {
          id: 'drawingId',
          name: 'drawingName',
        },
      ] as Drawing[]),
    });

    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings$: of([
        {
          id: 'estimateId',
          estimateId: 'estimateId',
          name: 'No Drawing',
        },
      ] as Drawing[]),
    });

    TestBed.configureTestingModule({
      declarations: [BreakdrawingComponent, SignedDecimalPipe],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BreakdrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('closeoutFacade.breakdown$.subscribe should set a value on updatedBreakdownPayload', () => {
      // Values already set during component onInit
      expect(component.updatedBreakdownPayload.id).toEqual(dummyPayload.id);
      expect(component.updatedBreakdownPayload.estimateId).toEqual(dummyPayload.estimateId);
    });
  });

  it('should update factor and emit with dataSourceUpdating', () => {
    component.updatedBreakdownPayload = dummyPayload;
    jest.spyOn(component.drawingBreakdownsChanged, 'emit');
    component.dataSourceUpdating('7', { factor: 1.8 });
    expect(component.updatedBreakdownPayload.drawingBreakdowns[0].factor).toEqual(1.8);
    expect(component.drawingBreakdownsChanged.emit).toHaveBeenCalledWith(
      component.updatedBreakdownPayload.drawingBreakdowns
    );
  });

  it('should call onEditorPreparing to focus', () => {
    var fakePrepare = {
      dataField: 'factor',
      parentType: 'dataRow',
      editorOptions: { onFocusIn: null },
    };

    expect(fakePrepare.editorOptions.onFocusIn).toBeFalsy();

    component.onEditorPreparing(fakePrepare);

    // Should be truthy instead of null
    expect(fakePrepare.editorOptions.onFocusIn).toBeTruthy();
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.en);
    });

    it('should use the object for French if French', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr-FR');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.fr);
    });

    it('should use the object for German if Swiss German', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('de-CH');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.de);
    });

    it('should set currentColumnWidths.globalAdjHours to 42 if language is English', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('en');
      component.drawingBreakColumnWidths.en.globalAdjHours = 42;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.en);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(42);
    });

    it('should set currentColumnWidths.globalAdjHours to 424 if language is French', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr');
      component.drawingBreakColumnWidths.fr.globalAdjHours = 424;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.fr);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(424);
    });

    it('should set currentColumnWidths.globalAdjHours to 4242 if language is German', () => {
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('de');
      component.drawingBreakColumnWidths.de.globalAdjHours = 4242;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.de);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(4242);
    });
  });

  [
    {
      unsortedList: [<Breakdown>{ name: 'wbs' }, <Breakdown>{ name: null }],
      expectedResult: [<Breakdown>{ name: null }, <Breakdown>{ name: 'wbs' }],
    },
    {
      unsortedList: [<Breakdown>{ name: 'wbs' }, <Breakdown>{ name: undefined }],
      expectedResult: [<Breakdown>{ name: undefined }, <Breakdown>{ name: 'wbs' }],
    },
    {
      unsortedList: [<Breakdown>{ name: 'wbs' }, <Breakdown>{ name: '' }],
      expectedResult: [<Breakdown>{ name: '' }, <Breakdown>{ name: 'wbs' }],
    },
    {
      unsortedList: [<Breakdown>{ name: 'wbs2' }, <Breakdown>{ name: 'wbs1' }],
      expectedResult: [<Breakdown>{ name: 'wbs1' }, <Breakdown>{ name: 'wbs2' }],
    },
    {
      unsortedList: [<Breakdown>{ name: null }, <Breakdown>{ name: 'wbs' }],
      expectedResult: [<Breakdown>{ name: null }, <Breakdown>{ name: 'wbs' }],
    },
  ].forEach((testCase) => {
    it('should test if sortBreakdownsByName sorts the Breakdown ascending correctly', () => {
      const result = component.sortBreakdownsByName(testCase.unsortedList);

      expect(result.length).toEqual(testCase.expectedResult.length);
      for (let index = 0; index < result.length; index++) {
        expect(result[index].name).toEqual(testCase.expectedResult[index].name);
      }
    });
  });
  [
    {
      drawings: <any>[
        {
          id: '0',
          name: 'No Drawing',
          estimateId: '0',
        },
        {
          id: '1',
          name: 'drawing1',
        },
        {
          id: '2',
          name: 'drawing2',
        },
        {
          id: '4',
          name: 'drawing4',
        },
      ],
      physicalDrawings: [],
      breakdown: <any>{
        drawingBreakdowns: [
          {
            name: 'oldName1',
            drawingId: '3',
          },
          {
            name: 'oldName1',
            drawingId: '1',
          },
          {
            name: 'oldName4',
            drawingId: '4',
          },
        ],
      },
      expectedDrawings: [
        {
          id: '0',
          name: 'No Drawing',
          estimateId: '0',
        },
        {
          id: '1',
          name: 'drawing1',
        },
        {
          id: '4',
          name: 'drawing4',
        },
      ],
    },
    {
      drawings: <any>[],
      physicalDrawings: [
        {
          id: '0',
          name: 'No Drawing',
        },
        {
          id: '1',
          name: 'drawing1',
        },
        {
          id: '2',
          name: 'drawing2',
        },
        {
          id: '4',
          name: 'drawing4',
        },
      ],
      breakdown: <any>{
        drawingBreakdowns: [
          {
            name: 'oldName1',
            drawingId: '3',
          },
          {
            name: 'oldName1',
            drawingId: '1',
          },
          {
            name: 'oldName4',
            drawingId: '4',
          },
        ],
      },
      expectedDrawings: [
        {
          id: '0',
          name: 'No Drawing',
          estimateId: '0',
        },
        {
          id: '1',
          name: 'drawing1',
        },
        {
          id: '4',
          name: 'drawing4',
        },
      ],
    },
    {
      drawings: <any>[
        {
          id: '4',
          name: 'drawing4',
        },
      ],
      physicalDrawings: [
        {
          id: '0',
          name: 'No Drawing',
        },
        {
          id: '1',
          name: 'drawing1',
        },
        {
          id: '2',
          name: 'drawing2',
        },
      ],
      breakdown: <any>{
        drawingBreakdowns: [
          {
            name: 'oldName1',
            drawingId: '3',
          },
          {
            name: 'oldName1',
            drawingId: '1',
          },
          {
            name: 'oldName4',
            drawingId: '4',
          },
        ],
      },
      expectedDrawings: [
        {
          id: '0',
          name: 'No Drawing',
          estimateId: '0',
        },
        {
          id: '1',
          name: 'drawing1',
        },
        {
          id: '4',
          name: 'drawing4',
        },
      ],
    },
  ].forEach((testCase) => {
    it('should map the drawings name based on drawingId and allActiveDrawings$ or set No Drawing if the drawing was removed', () => {
      drawingsApi.allActiveDrawings$ = of(testCase.drawings);
      hcuiEstimatesApi.selectedEstimatePhysicalDrawings$ = of(testCase.physicalDrawings);
      closeoutFacadeStub.breakdown$ = of(testCase.breakdown);

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('No Drawing');

      fixture = TestBed.createComponent(BreakdrawingComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.updatedBreakdownPayload.drawingBreakdowns[0].name).toEqual(testCase.expectedDrawings[0].name);
      expect(component.updatedBreakdownPayload.drawingBreakdowns[1].name).toEqual(testCase.expectedDrawings[1].name);
      expect(component.updatedBreakdownPayload.drawingBreakdowns[2].name).toEqual(testCase.expectedDrawings[2].name);
    });
  });
});
