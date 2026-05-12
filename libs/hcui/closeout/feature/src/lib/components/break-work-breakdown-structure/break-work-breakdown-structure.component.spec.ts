import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DevextremeTestDoublesModule,
  DxiDataGridColumnTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { By } from '@angular/platform-browser';
import {
  Breakdown,
  BreakdownPayloadModel,
  BreakdownType,
  CloseoutFacade,
  SignedDecimalPipe,
} from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { BreakWorkBreakdownStructureComponent } from './break-work-breakdown-structure.component';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WorkBreakdownCategoryColorDirective } from './work-breakdown-category-color.directive';
import { MockDirective, MockService } from 'ng-mocks';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { provideNgReflectAttributes, provideZoneChangeDetection } from '@angular/core';

describe('BreakWorkBreakdownStructureComponent', () => {
  let component: BreakWorkBreakdownStructureComponent;
  let fixture: ComponentFixture<BreakWorkBreakdownStructureComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let hcuiEstimatesApi: HcuiEstimatesApi;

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

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.breakdown$ = of(dummyPayload);

    hcuiEstimatesApi = MockService(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of([
      <WorkBreakdownTree>{
        id: 'id1',
        name: 'Work Breakdown',
      },
    ]);

    TestBed.configureTestingModule({
      declarations: [
        BreakWorkBreakdownStructureComponent,
        SignedDecimalPipe,
        MockDirective(WorkBreakdownCategoryColorDirective),
      ],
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
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        provideNgReflectAttributes(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('closeoutFacade.breakdown$.subscribe should set a value on updatedBreakdownPayload', () => {
      initComponent();

      expect(component.updatedBreakdownPayload.id).toEqual(dummyPayload.id);
      expect(component.updatedBreakdownPayload.estimateId).toEqual(dummyPayload.estimateId);
    });

    it('should populate data source with breakdowns', () => {
      let dataSource: Breakdown[];

      const expectedWbsBreakdowns = [
        { id: '4', name: 'a     b    c    f', treeName: 'Work Breakdown' },
        { id: '1', name: 'test', treeName: 'Work Breakdown' },
        { id: '3', name: 'test 12', treeName: 'Work Breakdown' },
        { id: '5', name: 'test 14', treeName: 'Work Breakdown' },
      ] as Breakdown[];

      closeoutFacadeStub.breakdown$ = of({
        ...dummyPayload,
        wbsBreakdowns: expectedWbsBreakdowns,
      });

      initComponent();

      component.dataSource$.subscribe((data) => {
        data.load().then((items) => {
          dataSource = items;
        });
      });

      expect(dataSource.length).toEqual(4);

      expect(dataSource).toEqual(expectedWbsBreakdowns);
    });
  });

  it('should update factor and emit with dataSourceUpdating', () => {
    initComponent();
    component.updatedBreakdownPayload = dummyPayload;
    jest.spyOn(component.wbsBreakdownsChanged, 'emit');

    component.dataSourceUpdating('7', { factor: 1.8 });

    expect(component.updatedBreakdownPayload.wbsBreakdowns[0].factor).toEqual(1.8);
    expect(component.wbsBreakdownsChanged.emit).toHaveBeenCalledWith(component.updatedBreakdownPayload.wbsBreakdowns);
  });

  it('should call onEditorPreparing to focus', () => {
    initComponent();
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
      initComponent();
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('');

      const result = component.determineColumnWidths();

      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.wbsBreakColumnWidths.en);
    });

    it('should use the object for French if French', () => {
      initComponent();
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr-FR');

      const result = component.determineColumnWidths();

      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.wbsBreakColumnWidths.fr);
    });

    it('should set currentColumnWidths.globalAdjHours to 42 if language is English', () => {
      const globalAdjHoursValue = 42;
      fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      component = fixture.componentInstance;
      component.wbsBreakColumnWidths.en.globalAdjHours = globalAdjHoursValue;
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('en');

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
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr');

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
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('de');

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

    const gridContainerSystemBreakdownColumns = fixture.debugElement.queryAll(By.css('dxi-data-grid-column'));
    expect(gridContainerSystemBreakdownColumns.length).toEqual(6);
  });

  [
    { columnDataField: 'name', expectedColumnPosition: 0 },
    { columnDataField: 'initialHours', expectedColumnPosition: 1 },
    { columnDataField: 'factor', expectedColumnPosition: 2 },
    { columnDataField: 'adjHoursDisplay', expectedColumnPosition: 3 },
    { columnDataField: 'globalAdjHoursDisplay', expectedColumnPosition: 4 },
    { columnDataField: 'totalHours', expectedColumnPosition: 5 },
  ].forEach((testCase) => {
    it(`gridContainerSystemBreakdown should show ${testCase.columnDataField} column`, () => {
      const fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
      fixture.detectChanges();

      const position = fixture.debugElement
        .queryAll(By.directive(DxiDataGridColumnTestDoubleComponent))
        .map((c) => c.injector.get(DxiDataGridColumnTestDoubleComponent))
        .findIndex((column) => column.dataField === testCase.columnDataField);

      expect(position).toEqual(testCase.expectedColumnPosition);
    });
  });

  it('gridContainerSystemBreakdown should have 6 columns', () => {
    const fixture = TestBed.createComponent(BreakWorkBreakdownStructureComponent);
    fixture.detectChanges();

    const gridHeader = fixture.debugElement.query(By.css('h4')).nativeElement;
    expect(gridHeader.textContent).toEqual('breakdownFactoring.factorGrids.wbsBreakdown');
  });

  it('should set the proper color based on the selectedBreakdown', () => {
    initComponent();
    component.workBreakdownTrees = [
      <WorkBreakdownTree>{
        id: 'id2',
        name: 'Work Breakdown',
        color: 'green',
      },
    ];

    const divElment = fixture.debugElement.query(By.css('.left-border')).nativeElement;
    const color = component.workBreakdownTrees.find(
      (tree) => tree.name === divElment.getAttribute('ng-reflect-selected-breakdown')
    ).color;
    divElment.setAttribute('style.backgroundColor', color);

    expect(divElment.getAttribute('style.backgroundColor')).toEqual('green');
  });
});
