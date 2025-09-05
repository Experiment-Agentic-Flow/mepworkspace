import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { PreviousDrawingsGridConfig } from './configuration/previous-drawings-grid.config';
import { PreviousDrawingsComponent } from './previous-drawings.component';

validateDevExtremeLicense();

describe('PreviousDrawingsComponent', () => {
  let component: PreviousDrawingsComponent;
  let fixture: ComponentFixture<PreviousDrawingsComponent>;
  let drawingsFacade: DrawingsFacade;
  let toastService: MepToastService;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;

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
          mode: 'single',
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

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    drawingsFacade = MockService(DrawingsFacade, {
      activeSort$: EMPTY,
      busy$: of(false),
      convertingDrawings$: EMPTY,
      currentActiveAndInactiveDrawings$: EMPTY,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      exportDrawings() {
        return Promise.resolve();
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffApi);
    (sharedGraphicalTakeoffApi.exportDrawings as jest.Mock).mockReturnValue(Promise.resolve());

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    await TestBed.configureTestingModule({
      declarations: [
        PreviousDrawingsComponent,
        MockComponent(ProjectFilesSelectorComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(MEPGridComponent),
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
        { provide: TranslocoService },
        { provide: MepToastService, useValue: toastService },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => sharedGraphicalTakeoffApi },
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
      drawingsFacade.currentActiveAndInactiveDrawings$ = <any>of([
        {
          id: 'drawing-id-1',
          scaleId: scaleId,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
          activeVersionId: null,
        },
        {
          id: 'drawing-id-2',
          scaleId: scaleId,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
          activeVersionId: 'drawing-id-1',
        },
        {
          id: 'drawing-id-3',
          scaleId: scaleId,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
          activeVersionId: 'drawing-id-1',
        },
        {
          id: 'drawing-id-4',
          scaleId: scaleId,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
          activeVersionId: 'drawing-id-5',
        },
      ]);
      drawingsFacade.convertingDrawings$ = <any>of([
        {
          id: 'drawing-id-7',
          scaleId: scaleId,
          hasAnnotations: false,
          isConverting: true,
          isDigitalDrawing: true,
          activeVersionId: 'drawing-id-1',
        },
      ]);

      createComponent();
      component.key = 'drawing-id-1';
      component.ngOnInit();
      const emissions = [];

      component.drawings$.subscribe((v) => emissions.push(v));

      fixture.detectChanges();
      expect(component.gridOptions.dataSource).toEqual([
        {
          id: 'drawing-id-2',
          scaleId: scaleId,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
          activeVersionId: 'drawing-id-1',
        },
        {
          id: 'drawing-id-3',
          scaleId: scaleId,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
          activeVersionId: 'drawing-id-1',
        },
        {
          id: 'drawing-id-7',
          scaleId: scaleId,
          hasAnnotations: false,
          isConverting: true,
          isDigitalDrawing: true,
          activeVersionId: 'drawing-id-1',
        },
      ]);
      expect(component.gridOptions).toEqual(expect.objectContaining(partialExpectedGridOptions));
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

  describe('onRowUpdating', () => {
    it('should save the new and old drawing name to the component if edited', () => {
      createComponent();

      const rowUpdateArgs = <any>{
        newData: { name: 'drawing name', id: 1 },
        oldData: { name: 'old drawing name', id: 1, numberText: 'old number text' },
      };
      component.onRowUpdating(rowUpdateArgs);

      expect(component.newDrawingName).toEqual(rowUpdateArgs.newData.name);
      expect(component.oldDrawingName).toEqual(rowUpdateArgs.oldData.name);
      expect(component.newDrawingNumberText).toEqual(rowUpdateArgs.oldData.numberText);
      expect(component.oldDrawingNumberText).toEqual(rowUpdateArgs.oldData.numberText);
    });

    it('should save the old and new drawing versionText to the component if edited', () => {
      createComponent();
      component.newDrawingVersionText = '';
      component.oldDrawingVersionText = '';
      fixture.detectChanges();

      const rowUpdateArgs = <any>{
        newData: { versionText: 'drawing versionText', id: 1 },
        oldData: { versionText: 'old drawing versionText', id: 1 },
      };
      component.onRowUpdating(rowUpdateArgs);

      expect(component.newDrawingVersionText).toEqual(rowUpdateArgs.newData.versionText);
      expect(component.oldDrawingVersionText).toEqual(rowUpdateArgs.oldData.versionText);
    });

    it('should save the old and new drawing numberText to the component if edited', () => {
      createComponent();

      const rowUpdateArgs = <any>{
        newData: { numberText: 'drawing numberText', id: 1 },
        oldData: { numberText: 'old drawing numberText', id: 1, name: 'old drawing name' },
      };
      component.onRowUpdating(rowUpdateArgs);

      expect(component.newDrawingNumberText).toEqual(rowUpdateArgs.newData.numberText);
      expect(component.oldDrawingNumberText).toEqual(rowUpdateArgs.oldData.numberText);
      expect(component.newDrawingName).toEqual(rowUpdateArgs.oldData.name);
      expect(component.oldDrawingName).toEqual(rowUpdateArgs.oldData.name);
    });
  });

  describe('onRowUpdated', () => {
    it('should save with the updated drawing name if the drawing name was changed ', () => {
      createComponent();
      component.newDrawingName = 'new drawing name';
      component.oldDrawingName = 'old drawing name';
      component.newDrawingNumberText = 'old drawing numberText';
      component.oldDrawingNumberText = 'old drawing numberText';

      fixture.detectChanges();
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'editDrawingNameAndNumber').mockImplementation();

      component.onRowUpdated(<any>{ data: { id: '1234' } });

      expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledWith(
        '1234',
        'new drawing name',
        'old drawing name',
        'old drawing numberText',
        'old drawing numberText'
      );
      expect(component.oldDrawingName).toBeUndefined();
      expect(component.newDrawingName).toBeUndefined();
      expect(component.oldDrawingNumberText).toBeUndefined();
      expect(component.newDrawingNumberText).toBeUndefined();
    });

    it('should not save the drawing name if it hasnt changed', () => {
      createComponent();
      component.newDrawingName = 'drawing name';
      component.oldDrawingName = 'drawing name';
      component.newDrawingNumberText = 'drawing numberText';
      component.oldDrawingNumberText = 'drawing numberText';
      fixture.detectChanges();
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'editDrawingNameAndNumber').mockImplementation();

      component.onRowUpdated(<any>{ data: { id: '1234' } });

      expect(drawingsFacade.editDrawingNameAndNumber).not.toHaveBeenCalled();
    });

    it('should save with updated number text if the number text has changed ', () => {
      createComponent();
      component.newDrawingName = 'drawing name';
      component.oldDrawingName = 'drawing name';
      component.newDrawingNumberText = 'new number text';
      component.oldDrawingNumberText = 'old number text';
      fixture.detectChanges();
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'editDrawingNameAndNumber').mockImplementation();
      component.onRowUpdated(<any>{ data: { id: '1234' } });
      expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledWith(
        '1234',
        'drawing name',
        'drawing name',
        'new number text',
        'old number text'
      );
      expect(component.oldDrawingName).toBeUndefined();
      expect(component.newDrawingName).toBeUndefined();
      expect(component.oldDrawingNumberText).toBeUndefined();
      expect(component.newDrawingNumberText).toBeUndefined();
    });

    it('should not save the number text if it hasnt changed', () => {
      createComponent();
      component.newDrawingName = 'drawing name';
      component.oldDrawingName = 'drawing name';
      component.newDrawingNumberText = 'number text';
      component.oldDrawingNumberText = 'number text';
      fixture.detectChanges();
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'editDrawingNameAndNumber').mockImplementation();

      component.onRowUpdated(<any>{ data: { id: '1234' } });

      expect(drawingsFacade.editDrawingNameAndNumber).not.toHaveBeenCalled();
    });

    it('should save with the updated version text if the version text has changed ', () => {
      createComponent();
      component.newDrawingVersionText = 'new version text';
      component.oldDrawingVersionText = 'old version text';
      fixture.detectChanges();
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'editDrawingVersionText');

      component.onRowUpdated(<any>{ data: { id: '1234' } });

      expect(drawingsFacade.editDrawingVersionText).toHaveBeenCalledWith(
        '1234',
        'new version text',
        'old version text'
      );
      expect(component.oldDrawingVersionText).toBeUndefined();
      expect(component.newDrawingVersionText).toBeUndefined();
    });

    it('should not save the version text if it hasnt changed', () => {
      createComponent();
      component.newDrawingVersionText = 'version text';
      component.oldDrawingVersionText = 'version text';
      fixture.detectChanges();
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      jest.spyOn(drawingsFacade, 'editDrawingVersionText');

      component.onRowUpdated(<any>{ data: { id: '1234' } });

      expect(drawingsFacade.editDrawingVersionText).not.toHaveBeenCalled();
    });
  });

  describe('onEditorPreparing', () => {
    it('should disable the editor options if is converting', () => {
      createComponent();
      const editingEvent = <any>{
        parentType: 'dataRow',
        editorOptions: {
          disabled: false,
        },
        row: { data: { isConverting: true } },
      };

      component.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.disabled).toBe(true);
    });

    it('should not disable the editor options if parentType is not data row', () => {
      createComponent();
      const editingEvent = <any>{
        parentType: 'test',
        editorOptions: {
          disabled: false,
        },
        row: { data: { isConverting: true } },
      };

      component.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.disabled).toBe(false);
    });

    it('should set the editors maxLength to 250 if parentType is datarow and datafield is name', () => {
      createComponent();
      const editingEvent = <any>{
        parentType: 'dataRow',
        editorOptions: {
          disabled: false,
          maxLength: 10,
        },
        dataField: 'name',
        row: { data: { isConverting: false } },
      };

      component.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.maxLength).toBe(250);
    });

    it('should not set the editors maxLength to 250 if parent type is not datarow', () => {
      createComponent();
      const editingEvent = <any>{
        parentType: 'test',
        editorOptions: {
          disabled: false,
          maxLength: 10,
        },
        dataField: 'name',
        row: { data: { isConverting: true } },
      };

      component.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.maxLength).toBe(10);
    });
  });

  describe('onCellClick', () => {
    it('should call onCellClick event when click on downloadPreviousVersion dataField ', () => {
      createComponent();
      const downloadPreviousVersionSpy = jest.spyOn(component, 'downloadPreviousVersion');

      const event = <any>{
        rowType: 'data',
        data: { id: 'test123', name: 'name123' },
        column: { dataField: 'downloadPreviousVersion' },
        row: { data: {} },
      };

      const cellData = {
        id: 'test123',
        name: 'name123',
      };

      component.onCellClick(event);

      expect(event.column.dataField).toBe('downloadPreviousVersion');
      expect(downloadPreviousVersionSpy).toHaveBeenCalledWith(cellData);
    });

    it('should call onCellClick event when dataField is other than downloadPreviousVersion', () => {
      createComponent();

      const event = <any>{
        rowType: 'data',
        data: { id: 'test123' },
        column: { dataField: 'createdDate' },
        row: { data: {} },
      };
      component.onCellClick(event);

      expect(event.column.dataField).toBe('createdDate');
    });

    it('should not redirect when click on downloadPreviousVersion dataField while converting the drawing', () => {
      createComponent();

      const event = <any>{
        rowType: 'data',
        data: { id: 'test123' },
        column: { dataField: 'downloadPreviousVersion' },
        row: { data: <any>{ id: 'test123', name: 'test', isConverting: true } },
      };
      component.onCellClick(event);

      expect(event.column.dataField).toBe('downloadPreviousVersion');
    });
  });

  describe('downloadPreviousVersion', () => {
    it('should export selected drawings', fakeAsync(() => {
      createComponent();

      const cellData = {
        id: 'drawing-1',
        name: 'drawing name',
      };

      fixture.detectChanges();

      component.downloadPreviousVersion(cellData);
      fixture.detectChanges();
      tick(100);
      expect(sharedGraphicalTakeoffApi.exportDrawings).toHaveBeenCalledWith(['drawing-1'], 'drawing name');
    }));

    it('should keep track of export in progress', fakeAsync(() => {
      let resolvePromise;
      const promise = new Promise<void>((resolve) => {
        resolvePromise = resolve;
      });
      (sharedGraphicalTakeoffApi.exportDrawings as jest.Mock).mockImplementation(() => promise);
      drawingsFacade.busy$ = of(false);

      createComponent();

      const cellData = {
        id: 'drawing-1',
        name: 'drawing name',
      };

      component.ngOnInit();
      let isBusy = false;
      const sub = component.isBusy$.subscribe((busy) => {
        isBusy = busy;
      });

      try {
        tick();
        expect(isBusy).toBe(false);

        component.downloadPreviousVersion(cellData);
        expect(isBusy).toBe(true);

        tick();
        expect(isBusy).toBe(true);

        resolvePromise();
        tick();
        expect(isBusy).toBe(false);
      } finally {
        sub.unsubscribe();
      }
    }));

    it('should log error and reset progress', (done) => {
      (sharedGraphicalTakeoffApi.exportDrawings as jest.Mock).mockImplementation(() => Promise.reject());
      createComponent();

      const cellData = {
        data: { id: 'drawing-1' },
        name: 'drawing name',
      };

      component.downloadPreviousVersion(cellData);

      // asserting after timeout to let the promise reject
      setTimeout(() => {
        expect(toastService.error).toHaveBeenCalledWith('drawings.drawingExportError');
        component.isBusy$.pipe(take(1)).subscribe((isBusy) => {
          expect(isBusy).toBe(false);
          done();
        });
      });
    });
  });
});
