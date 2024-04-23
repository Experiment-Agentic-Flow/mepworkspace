import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PreviousDrawingsComponent } from './previous-drawings.component';
import { PreviousDrawingsGridConfig } from './configuration/previous-drawings-grid.config';
import { act } from '@ngrx/effects';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';

describe('PreviousDrawingsComponent', () => {
  let component: PreviousDrawingsComponent;
  let fixture: ComponentFixture<PreviousDrawingsComponent>;
  let stateService: StateService;
  let drawingsFacade: DrawingsFacade;

  const previousDrawingsGridConfigMock = {
    getGridOptions() {
      return {
        sorting: {
          mode: '',
        },
        editing: {
          mode: '',
        },
        scrolling: {
          showScrollbar: '',
        },
        paging: {
          pageSize: 0,
          enabled: false,
        },
        selectedRowKeys: [],
        onContentReady: undefined,
        selection: {
          mode: 'multiple',
          showRowSelector: true,
          showCheckBoxesMode: 'always',
          selectAllMode: 'allPages',
        },
        remoteOperations: false,
        dataSource: {
          data: [{ id: 'test' }],
        },
        hoverStateEnabled: false,
        stateStoring: { storageKey: '' },
        toolbarOptions: {
          elementAttr: '',
          visible: false,
          items: [],
        },
        columns: [{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }],
      };
    },
  };

  const partialExpectedGridOptions = {
    keyExpr: 'id',
    editing: {
      mode: 'cell',
    },
    scrolling: {
      showScrollbar: 'onHover',
      mode: 'infinite',
    },
    hoverStateEnabled: true,
    showBorders: false,
  };
  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    await TestBed.configureTestingModule({
      declarations: [
        PreviousDrawingsComponent,
        MockComponent(ProjectFilesSelectorComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: PreviousDrawingsGridConfig, useFactory: () => previousDrawingsGridConfigMock },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(PreviousDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {   
    const scaleId = 'drawingsFeature.newDrawingList.noScaleSelected';
    
    it('should configure grid options and the datasource to a list of previous drawings for the specified active drawing', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.currentActiveAndInactiveDrawings$ = <any>(
        of([
          { id: 'drawing-id-1', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: null },
          { id: 'drawing-id-2', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
          { id: 'drawing-id-3', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
          { id: 'drawing-id-4', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-5' },
        ])
      );
      drawingsFacade.convertingDrawings$ = <any>(
        of([
          { id: 'drawing-id-7', scaleId: scaleId, hasAnnotations: false, isConverting: true, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
        ])
      );

      createComponent();
      component.key = 'drawing-id-1';
      component.ngOnInit();
      const emissions = [];
      
      component.drawings$.subscribe((v) => emissions.push(v));

      fixture.detectChanges();
      expect(component.gridOptions.dataSource).toEqual([
          { id: 'drawing-id-2', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
          { id: 'drawing-id-3', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
          { id: 'drawing-id-7', scaleId: scaleId, hasAnnotations: false, isConverting: true, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
      ]);
      expect(component.gridOptions).toEqual(jasmine.objectContaining(partialExpectedGridOptions));
    });

    it('should filter out non physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.currentActiveAndInactiveDrawings$ = <any>of([
        {
          id: 'drawing-id-1',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
        },
        {
          id: 'drawing-id-2',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: false,
          isConverting: false,
          isDigitalDrawing: false,
          pngPath: 'mock-png-path',
        },
        {
          id: 'drawing-id-3',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: false,
          isConverting: false,
          isDigitalDrawing: false,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
        {
          id: 'drawing-id-4',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: false,
          isConverting: false,
          isDigitalDrawing: false,
          imagePath: null,
          pngPath: null,
        },
      ]);
      drawingsFacade.convertingDrawings$ = <any>of([
        {
          id: 'drawing-id-5',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: false,
          isConverting: true,
          isDigitalDrawing: true,

        },
      ]);

      createComponent();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe((v) => emissions.push(v));
      fixture.detectChanges();
      expect(emissions).toEqual([
        [
          {
            id: 'drawing-id-1',
            scaleId: NOT_SET_SCALE_ID,
            hasAnnotations: true,
            isConverting: false,
            isDigitalDrawing: true,
          },
          {
            id: 'drawing-id-5',
            scaleId: NOT_SET_SCALE_ID,
            hasAnnotations: false,
            isConverting: true,
            isDigitalDrawing: true,
          },
        ],
      ]);
    });
  });
});
