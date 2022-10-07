import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/shared/testing/devextreme/test-double/util";
import { BreakdrawingComponent } from './breakdrawing.component';
import { of } from 'rxjs';
import { Breakdown, BreakdownPayloadModel, SignedDecimalPipe } from '@hcworkspace/hcui/closeout/data-access';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { using } from 'jasmine-test-cases';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';

describe('BreakdrawingComponent', () => {
  let component: BreakdrawingComponent;
  let fixture: ComponentFixture<BreakdrawingComponent>;
  let dummyBreakdown: Breakdown
  let dummyPayload: BreakdownPayloadModel;

  beforeEach(waitForAsync(() => {
    dummyBreakdown = {
      id: "7",
      name: "dummyBreak",
      initialHours: 0,
      factor: 0,
      adjHours: 0,
      globalAdjHours: 0,
      globalAdjHoursDisplay: '',
      totalHours: 0,
      adjHoursDisplay: '+1.000'
    }

    dummyPayload = {
      id: "1",
      estimateId: "estimateId",
      selectedBreakdown: null,
      globalFactors: [],
      systemBreakdowns: [],
      drawingBreakdowns: [
        dummyBreakdown
      ],
      wbsBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0
    }

    const closeoutFacade = <any>{
      get breakdown$() {
        return of(dummyPayload);
      }
    };

    const stateService = <any>{
      get allDrawings$() {
        return of([
          {
            id: 'estimateId',
            estimateId: 'estimateId',
            name: 'No Drawing'
          }
        ]);
      },
      get selectedEstimatePhysicalDrawings$() {
        return of([
          {
            id: 'drawingId',
            name: 'drawingName'
          }
        ]);
      },
    };

    TestBed.configureTestingModule({
      declarations: [BreakdrawingComponent, SignedDecimalPipe],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: CloseoutStateService, useFactory: () => stateService },
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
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
    spyOn(component.drawingBreakdownsChanged, 'emit');
    component.dataSourceUpdating("7", { factor: 1.8 });
    expect(component.updatedBreakdownPayload.drawingBreakdowns[0].factor).toEqual(1.8);
    expect(component.drawingBreakdownsChanged.emit).toHaveBeenCalledWith(component.updatedBreakdownPayload.drawingBreakdowns);
  });

  it('should call onEditorPreparing to focus', () => {
    var fakePrepare = {
      dataField: "factor",
      parentType: "dataRow",
      editorOptions: { onFocusIn: null }
    };

    expect(fakePrepare.editorOptions.onFocusIn).toBeFalsy();

    component.onEditorPreparing(fakePrepare);

    // Should be truthy instead of null
    expect(fakePrepare.editorOptions.onFocusIn).toBeTruthy();
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.en);
    })

    it('should use the object for French if French', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("fr-FR");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.fr);
    })

    it('should use the object for German if Swiss German', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("de-CH");
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.de);
    })

    it('should set currentColumnWidths.globalAdjHours to 42 if language is English', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("en");
      component.drawingBreakColumnWidths.en.globalAdjHours = 42;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.en);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(42);
    })

    it('should set currentColumnWidths.globalAdjHours to 424 if language is French', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("fr");
      component.drawingBreakColumnWidths.fr.globalAdjHours = 424;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.fr);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(424);
    })

    it('should set currentColumnWidths.globalAdjHours to 4242 if language is German', () => {
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue("de");
      component.drawingBreakColumnWidths.de.globalAdjHours = 4242;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.drawingBreakColumnWidths.de);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(4242);
    })
  })

  using
    .cases(
      [
        [<Breakdown>{ name: 'wbs' }, <Breakdown>{ name: null }],
        [<Breakdown>{ name: null }, <Breakdown>{ name: 'wbs' }],
      ],
      [
        [<Breakdown>{ name: 'wbs' }, <Breakdown>{ name: undefined }],
        [<Breakdown>{ name: undefined }, <Breakdown>{ name: 'wbs' }],
      ],
      [
        [<Breakdown>{ name: 'wbs' }, <Breakdown>{ name: '' }],
        [<Breakdown>{ name: '' }, <Breakdown>{ name: 'wbs' }],
      ],
      [
        [<Breakdown>{ name: 'wbs2' }, <Breakdown>{ name: 'wbs1' }],
        [<Breakdown>{ name: 'wbs1' }, <Breakdown>{ name: 'wbs2' }],
      ],
      [
        [<Breakdown>{ name: null }, <Breakdown>{ name: 'wbs' }],
        [<Breakdown>{ name: null }, <Breakdown>{ name: 'wbs' }],
      ]
    )
    .it('should test if sortBreakdownsByName sorts the Breakdown ascending correctly', (unsortedList, expectedResult) => {
      const result = component.sortBreakdownsByName(unsortedList);

      expect(result.length).toEqual(expectedResult.length);
      for (let index = 0; index < result.length; index++) {
        expect(result[index].name).toEqual(expectedResult[index].name);
      }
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
      it('should map the drawings name based on drawingId and allDrawings$ or set No Drawing if the drawing was removed', () => {
        const stateService = TestBed.inject(CloseoutStateService);
        spyOnProperty(stateService, 'allDrawings$').and.returnValue(of(testCase.drawings));
        spyOnProperty(stateService, 'selectedEstimatePhysicalDrawings$').and.returnValue(of(testCase.physicalDrawings));

        const closeoutFacade = TestBed.inject(CloseoutFacade);
        spyOnProperty(closeoutFacade, 'breakdown$').and.returnValue(of(testCase.breakdown));

        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue('No Drawing');

        fixture = TestBed.createComponent(BreakdrawingComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.updatedBreakdownPayload.drawingBreakdowns[0].name).toEqual(testCase.expectedDrawings[0].name);
        expect(component.updatedBreakdownPayload.drawingBreakdowns[1].name).toEqual(testCase.expectedDrawings[1].name);
        expect(component.updatedBreakdownPayload.drawingBreakdowns[2].name).toEqual(testCase.expectedDrawings[2].name);
      });
    });
});
