import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule, DxiColumnTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { By } from '@angular/platform-browser';
import { Breakdown, BreakdownPayloadModel, BreakdownType, CloseoutFacade, SignedDecimalPipe } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { BreakWorkBreakdownStructureComponent } from './break-work-breakdown-structure.component';
import { using } from 'jasmine-test-cases';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';

describe('BreakWorkBreakdownStructureComponent', () => {
  let component: BreakWorkBreakdownStructureComponent;
  let fixture: ComponentFixture<BreakWorkBreakdownStructureComponent>;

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

  const dummyPayload: BreakdownPayloadModel = {
    id: '1',
    estimateId: '3',
    selectedBreakdown: BreakdownType.WorkBreakdown,
    globalFactors: [],
    systemBreakdowns: [],
    drawingBreakdowns: [],
    wbsBreakdowns: [dummyBreakdown],
    unfactoredLaborHours: 0,
    totalLaborFactor: 0,
    totalLaborHours: 0,
  };

  const closeoutFacade = <any>{
    get breakdown$() {
      return of(dummyPayload);
    },
  };

  const closeoutStateService = <any>{
    get estimateWbsTreeList$() {
      return of([
        <WorkBreakdownTree>{
          id: 'id1',
          name: 'Work Breakdown',
        },
      ]);
    },
    getTreeIdColors() {
      return of([
        <any>{
          treeId: 'id1',
          color: 'yellow',
        },
      ]);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BreakWorkBreakdownStructureComponent, SignedDecimalPipe],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: CloseoutStateService, useFactory: () => closeoutStateService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('closeoutFacade.breakdown$.subscribe should set a value on updatedBreakdownPayload', () => {
      fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.updatedBreakdownPayload.id).toEqual(dummyPayload.id);
      expect(component.updatedBreakdownPayload.estimateId).toEqual(dummyPayload.estimateId);
    });
  });

  it('should update factor and emit with dataSourceUpdating', () => {
    fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.updatedBreakdownPayload = dummyPayload;
    spyOn(component.wbsBreakdownsChanged, 'emit');

    component.dataSourceUpdating('7', { factor: 1.8 });

    expect(component.updatedBreakdownPayload.wbsBreakdowns[0].factor).toEqual(1.8);
    expect(component.wbsBreakdownsChanged.emit).toHaveBeenCalledWith(
      component.updatedBreakdownPayload.wbsBreakdowns
    );
  });

  it('should call onEditorPreparing to focus', () => {
    fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const fakePrepare = {
      dataField: 'factor',
      parentType: 'dataRow',
      editorOptions: { onFocusIn: null },
    };

    expect(fakePrepare.editorOptions.onFocusIn).toBeFalsy();

    component.onEditorPreparing(fakePrepare);

    expect(fakePrepare.editorOptions.onFocusIn).toBeTruthy();
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue('');

      const result = component.determineColumnWidths();

      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.wbsBreakColumnWidths.en);
    });

    it('should use the object for French if French', () => {
      fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue('fr-FR');

      const result = component.determineColumnWidths();

      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.wbsBreakColumnWidths.fr);
    });

    it('should use the object for German if Swiss German', () => {
      fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue('de-CH');

      const result = component.determineColumnWidths();

      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.wbsBreakColumnWidths.de);
    });

    it('should set currentColumnWidths.globalAdjHours to 42 if language is English', () => {
      const globalAdjHoursValue = 42;
      fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      component = fixture.componentInstance;
      component.wbsBreakColumnWidths.en.globalAdjHours = globalAdjHoursValue;
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue('en');

      const result = component.determineColumnWidths();
      fixture.detectChanges();

      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.wbsBreakColumnWidths.en);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(globalAdjHoursValue);
    });

    it('should set currentColumnWidths.globalAdjHours to 424 if language is French', () => {
      const globalAdjHoursValue = 424;
      fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      component = fixture.componentInstance;
      component.wbsBreakColumnWidths.fr.globalAdjHours = globalAdjHoursValue;
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue('fr');

      const result = component.determineColumnWidths();
      fixture.detectChanges();

      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.wbsBreakColumnWidths.fr);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(globalAdjHoursValue);
    });

    it('should set currentColumnWidths.globalAdjHours to 4242 if language is German', () => {
      const globalAdjHoursValue = 4242;
      fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      component = fixture.componentInstance;
      component.wbsBreakColumnWidths.de.globalAdjHours = globalAdjHoursValue;
      const languageSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue('de');

      const result = component.determineColumnWidths();
      fixture.detectChanges();

      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.wbsBreakColumnWidths.de);
      expect(component.currentColumnWidths.globalAdjHours).toEqual(globalAdjHoursValue);
    });
  });

  it('gridContainerSystemBreakdown should have 6 columns', () => {
    const fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    fixture.detectChanges();

    const gridContainerSystemBreakdownColumns = fixture.debugElement.queryAll(By.css('dxi-column'));
    expect(gridContainerSystemBreakdownColumns.length).toEqual(6);
  });

  [
    { columnDataField: 'name', expectedColumnPosition: 0 },
    { columnDataField: 'initialHours', expectedColumnPosition: 1 },
    { columnDataField: 'factor', expectedColumnPosition: 2 },
    { columnDataField: 'adjHoursDisplay', expectedColumnPosition: 3 },
    { columnDataField: 'globalAdjHoursDisplay', expectedColumnPosition: 4 },
    { columnDataField: 'totalHours', expectedColumnPosition: 5 }
  ].forEach((testCase) => {
    it(`gridContainerSystemBreakdown should show ${testCase.columnDataField} column`, () => {
      const fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      fixture.detectChanges();

      const position = fixture.debugElement
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
        .findIndex((column) => column.dataField === testCase.columnDataField);

      expect(position).toEqual(testCase.expectedColumnPosition);
    });
  });

  it('gridContainerSystemBreakdown should have 6 columns', () => {
    const fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    fixture.detectChanges();

    const gridHeader = fixture.debugElement.query(By.css('h4')).nativeElement;
    expect(gridHeader.textContent).toEqual('en.breakdownFactoring.factorGrids.wbsBreakdown');
  });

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
    fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    component = fixture.componentInstance;
    const result = component.sortBreakdownsByName(unsortedList);

    expect(result.length).toEqual(expectedResult.length);
    for (let index = 0; index < result.length; index++) {
      expect(result[index].name).toEqual(expectedResult[index].name);
    }
  });

  it('should set the proper color based on the selectedBreakdown', () => {
    const estimateWbsTreeList = [
      <WorkBreakdownTree>{
        id: 'id1',
        name: 'WorkBreakdown2',
      },
      <WorkBreakdownTree>{
        id: 'id2',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        id: 'id3',
        name: 'WorkBreakdown4',
      },
    ];
    const treeIdColors = [
      {
        treeId: 'id1',
        color: 'red',
      },
      {
        treeId: 'id2',
        color: 'blue',
      },
      {
        treeId: 'id3',
        color: 'green',
      },
    ];

    const dummyPayload = {
      selectedBreakdown: BreakdownType.WorkBreakdown3,
    };

    const stateService = TestBed.inject(CloseoutStateService);
    spyOnProperty(stateService, 'estimateWbsTreeList$').and.returnValue(of(estimateWbsTreeList));
    spyOn(stateService, 'getTreeIdColors').and.returnValue(of(treeIdColors));

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'breakdown$').and.returnValue(of(dummyPayload));

    fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.getColor();

    expect(result).toEqual(estimateWbsTreeList[1].color);
  });
});
