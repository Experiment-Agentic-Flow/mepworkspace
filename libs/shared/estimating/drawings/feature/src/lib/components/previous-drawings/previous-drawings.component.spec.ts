import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { MockComponent, MockService, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { PreviousDrawingsComponent } from './previous-drawings.component';
import { PreviousDrawingsGridConfig } from './configuration/previous-drawings-grid.config';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { take } from 'rxjs/operators';

describe('PreviousDrawingsComponent', () => {
  let component: PreviousDrawingsComponent;
  let fixture: ComponentFixture<PreviousDrawingsComponent>;
  let drawingsFacade: DrawingsFacade;
  let toastService: MepToastService;
  let stateService: StateService;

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


  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    drawingsFacade = MockService(DrawingsFacade, {
      activeSort$: EMPTY,
      busy$: of(false),
      convertingDrawings$: EMPTY,
      currentActiveAndInactiveDrawings$: EMPTY,
    });

    stateService = MockService(StateService, {
      userId$: EMPTY,
      selectedEstimate$: EMPTY,
      accessToken$: EMPTY,
      selectedProject$: EMPTY,
      enableTrimbleConnectProjects$: EMPTY,
      updateAnnotationsScale() {},
      updateEstimateItemsScale() {},
      clearSession() {},
      exportDrawings() {
        return Promise.resolve();
      },
    });
    spyOnAllFunctions(stateService);
    (stateService.exportDrawings as jasmine.Spy).and.returnValue(Promise.resolve());

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    await TestBed.configureTestingModule({
      declarations: [
        PreviousDrawingsComponent,
        MockComponent(ProjectFilesSelectorComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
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
        { provide: StateService, useFactory: () => stateService },
      ],
    }).compileComponents();

    // fixture = TestBed.createComponent(PreviousDrawingsComponent);
    // component = fixture.componentInstance;
    // // drawingsFacade = TestBed.inject(DrawingsFacade);
    // // stateService = TestBed.inject(StateService);
    // fixture.detectChanges();
  });

  // afterAll(() => {
  //   fixture = null;
  //   component = null;
  //   drawingsFacade = null;
  //   stateService = null;
  // });

  // function createComponent() {
  //   fixture = TestBed.createComponent(PreviousDrawingsComponent);
  //   component = fixture.componentInstance;
  //   fixture.detectChanges();
  //   return component;
  // }


  // it('should create', () => {
  //   createComponent();
  //   expect(component).toBeTruthy();
  // });

//   describe('ngOnInit', () => {
//     const scaleId = 'drawingsFeature.newDrawingList.noScaleSelected';

//     it('should configure grid options and the datasource to a list of previous drawings for the specified active drawing', () => {
//       const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
//       drawingsFacade.currentActiveAndInactiveDrawings$ = <any>(
//         of([
//           { id: 'drawing-id-1', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: null },
//           { id: 'drawing-id-2', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
//           { id: 'drawing-id-3', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
//           { id: 'drawing-id-4', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-5' },
//         ])
//       );
//       drawingsFacade.convertingDrawings$ = <any>(
//         of([
//           { id: 'drawing-id-7', scaleId: scaleId, hasAnnotations: false, isConverting: true, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
//         ])
//       );

//       createComponent();
//       component.key = 'drawing-id-1';
//       component.ngOnInit();
//       const emissions = [];

//       component.drawings$.subscribe((v) => emissions.push(v));

//       fixture.detectChanges();
//       expect(component.gridOptions.dataSource).toEqual([
//         { id: 'drawing-id-2', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
//         { id: 'drawing-id-3', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
//         { id: 'drawing-id-7', scaleId: scaleId, hasAnnotations: false, isConverting: true, isDigitalDrawing: true, activeVersionId: 'drawing-id-1' },
//       ]);
//       expect(component.gridOptions).toEqual(jasmine.objectContaining(partialExpectedGridOptions));
//     });

//     it('should filter out non physical drawings', () => {
//       const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
//       drawingsFacade.currentActiveAndInactiveDrawings$ = <any>of([
//         {
//           id: 'drawing-id-1',
//           scaleId: NOT_SET_SCALE_ID,
//           hasAnnotations: true,
//           isConverting: false,
//           isDigitalDrawing: true,
//         },
//         {
//           id: 'drawing-id-2',
//           scaleId: NOT_SET_SCALE_ID,
//           hasAnnotations: false,
//           isConverting: false,
//           isDigitalDrawing: false,
//           pngPath: 'mock-png-path',
//         },
//         {
//           id: 'drawing-id-3',
//           scaleId: NOT_SET_SCALE_ID,
//           hasAnnotations: false,
//           isConverting: false,
//           isDigitalDrawing: false,
//           imagePath: 'mock-image-path',
//           pngPath: 'mock-png-path',
//         },
//         {
//           id: 'drawing-id-4',
//           scaleId: NOT_SET_SCALE_ID,
//           hasAnnotations: false,
//           isConverting: false,
//           isDigitalDrawing: false,
//           imagePath: null,
//           pngPath: null,
//         },
//       ]);
//       drawingsFacade.convertingDrawings$ = <any>of([
//         {
//           id: 'drawing-id-5',
//           scaleId: NOT_SET_SCALE_ID,
//           hasAnnotations: false,
//           isConverting: true,
//           isDigitalDrawing: true,

//         },
//       ]);

//       createComponent();

//       const emissions = [];
//       fixture.componentInstance.drawings$.subscribe((v) => emissions.push(v));
//       fixture.detectChanges();
//       expect(emissions).toEqual([
//         [
//           {
//             id: 'drawing-id-1',
//             scaleId: NOT_SET_SCALE_ID,
//             hasAnnotations: true,
//             isConverting: false,
//             isDigitalDrawing: true,
//           },
//           {
//             id: 'drawing-id-5',
//             scaleId: NOT_SET_SCALE_ID,
//             hasAnnotations: false,
//             isConverting: true,
//             isDigitalDrawing: true,
//           },
//         ],
//       ]);
//     });
//   });

//   describe('onRowUpdating', () => {
//     it('should save the new and old drawing name to the component if edited', () => {
//       createComponent();
//       component.newDrawingName = '';
//       component.oldDrawingName = '';
//       fixture.detectChanges();

//       const rowUpdateArgs = <any>{
//         newData: { name: 'drawing name', id: 1 },
//         oldData: { name: 'old drawing name', id: 1 },
//       };
//       component.onRowUpdating(rowUpdateArgs);

//       expect(component.newDrawingName).toEqual(rowUpdateArgs.newData.name);
//       expect(component.oldDrawingName).toEqual(rowUpdateArgs.oldData.name);
//     });

//     it('should save the old and new drawing versionText to the component if edited', () => {
//       createComponent();
//       component.newDrawingVersionText = '';
//       component.oldDrawingVersionText = '';
//       fixture.detectChanges();

//       const rowUpdateArgs = <any>{
//         newData: { versionText: 'drawing versionText', id: 1 },
//         oldData: { versionText: 'old drawing versionText', id: 1 },
//       };
//       component.onRowUpdating(rowUpdateArgs);

//       expect(component.newDrawingVersionText).toEqual(rowUpdateArgs.newData.versionText);
//       expect(component.oldDrawingVersionText).toEqual(rowUpdateArgs.oldData.versionText);
//     });
//   });

//   describe('onRowUpdated', () => {
//     it('should save with the updated drawing name if the drawing name has changed ', () => {
//       createComponent();
//       component.newDrawingName = 'new drawing name';
//       component.oldDrawingName = 'old drawing name';
//       fixture.detectChanges();
//       const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
//       spyOn(drawingsFacade, 'editDrawingName');

//       component.onRowUpdated(<any>{ data: { id: '1234' } });

//       expect(drawingsFacade.editDrawingName).toHaveBeenCalledWith('1234', 'new drawing name', 'old drawing name');
//       expect(component.oldDrawingName).toBeUndefined();
//       expect(component.newDrawingName).toBeUndefined();
//     });

//     it('should not save the drawing name if it hasnt changed', () => {
//       createComponent();
//       component.newDrawingName = 'drawing name';
//       component.oldDrawingName = 'drawing name';
//       fixture.detectChanges();
//       const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
//       spyOn(drawingsFacade, 'editDrawingName');

//       component.onRowUpdated(<any>{ data: { id: '1234' } });

//       expect(drawingsFacade.editDrawingName).not.toHaveBeenCalled();
//     });

//     it('should save with the updated version text if the version text has changed ', () => {
//       createComponent();
//       component.newDrawingVersionText = 'new version text';
//       component.oldDrawingVersionText = 'old version text';
//       fixture.detectChanges();
//       const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
//       spyOn(drawingsFacade, 'editDrawingVersionText');

//       component.onRowUpdated(<any>{ data: { id: '1234' } });

//       expect(drawingsFacade.editDrawingVersionText).toHaveBeenCalledWith('1234', 'new version text', 'old version text');
//       expect(component.oldDrawingVersionText).toBeUndefined();
//       expect(component.newDrawingVersionText).toBeUndefined();
//     });

//     it('should not save the version text if it hasnt changed', () => {
//       createComponent();
//       component.newDrawingVersionText = 'version text';
//       component.oldDrawingVersionText = 'version text';
//       fixture.detectChanges();
//       const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
//       spyOn(drawingsFacade, 'editDrawingVersionText');

//       component.onRowUpdated(<any>{ data: { id: '1234' } });

//       expect(drawingsFacade.editDrawingVersionText).not.toHaveBeenCalled();
//     });
//   });

//   describe('onEditorPreparing', () => {
//     it('should disable the editor options if is converting', () => {
//       createComponent();
//       const editingEvent = <any>{
//         parentType: 'dataRow',
//         editorOptions: {
//           disabled: false
//         },
//         row: { data: { isConverting: true } },
//       };

//      component.onEditorPreparing(editingEvent);

//       expect(editingEvent.editorOptions.disabled).toBe(true);
//     });

//     it('should not disable the editor options if parentType is not data row', () => {
//       createComponent();
//       const editingEvent = <any>{
//         parentType: 'test',
//         editorOptions: {
//           disabled: false
//         },
//         row: { data: { isConverting: true } },
//       };

//      component.onEditorPreparing(editingEvent);

//       expect(editingEvent.editorOptions.disabled).toBe(false);
//     });

//     it('should set the editors maxLength to 250 if parentType is datarow and datafield is name', () => {
//       createComponent();
//       const editingEvent = <any>{
//         parentType: 'dataRow',
//         editorOptions: {
//           disabled: false,
//           maxLength: 10
//         },
//         dataField: 'name',
//         row: { data: { isConverting: false } },
//       };

//       component.onEditorPreparing(editingEvent);

//       expect(editingEvent.editorOptions.maxLength).toBe(250);
//     });

//     it('should not set the editors maxLength to 250 if parent type is not datarow', () => {
//       createComponent();
//       const editingEvent = <any>{
//         parentType: 'test',
//         editorOptions: {
//           disabled: false,
//           maxlength: 10
//         },
//         dataField: 'name',
//         row: { data: { isConverting: true } },
//       };

//       component.onEditorPreparing(editingEvent);

//       expect(editingEvent.editorOptions.maxlength).toBe(10);
//     });
//   });

// ////////////////////////////////////////////////////////////////////////////
//   // it('should show the Download Previous Versions button on row hover', fakeAsync(() => {
//   //   const fixture = TestBed.createComponent(WrapperComponent);
//   //   const cellData = {
//   //     previousVersions: {
//   //       expanded: false,
//   //       hasPreviousDrawings: true,
//   //     }
//   //   };

//   //   const component = fixture.componentInstance;
//   //   component.dataSource = [cellData];
//   //   component.columns = [
//   //     {
//   //       dataField: 'previousVersions',
//   //       name: 'previousVersions',
//   //       cellTemplate: 'showHidePreviousVersionsCelltemplate',
//   //     },
//   //   ];

//   //   fixture.detectChanges();
//   //   tick(100);

//   //   const showCellTemplate = fixture.debugElement.nativeElement.querySelector('#downloadPreviousVersionButton') as HTMLDivElement;
//   //   const hideCellTemplate = fixture.debugElement.nativeElement.querySelector('#hidePreviousVersions') as HTMLDivElement;

//   //   expect(showCellTemplate).toBeTruthy();
//   //   expect(hideCellTemplate).toBeFalsy();
//   // }));

//   // it('should NOT show the Download Previous Versions button as default', fakeAsync(() => {
//   //   const fixture = TestBed.createComponent(WrapperComponent);
//   //   const cellData = {
//   //     previousVersions: {
//   //       expanded: true,
//   //       hasPreviousDrawings: true,
//   //     }
//   //   };

//   //   const component = fixture.componentInstance;
//   //   component.dataSource = [cellData];
//   //   component.columns = [
//   //     {
//   //       dataField: 'previousVersions',
//   //       name: 'previousVersions',
//   //       cellTemplate: 'showHidePreviousVersionsCelltemplate',
//   //     },
//   //   ];

//   //   fixture.detectChanges();
//   //   tick(100);

//   //   const showCellTemplate = fixture.debugElement.nativeElement.querySelector('#showPreviousVersions') as HTMLDivElement;
//   //   const hideCellTemplate = fixture.debugElement.nativeElement.querySelector('#hidePreviousVersions') as HTMLDivElement;

//   //   expect(showCellTemplate).toBeFalsy();
//   //   expect(hideCellTemplate).toBeTruthy();
//   // }));

//   // describe('downloadPreviousVersion', () => {
//     // it('should export selected drawings', fakeAsync(() => {
//     //   createComponent();
//     //   const e = {
//     //     data: { id: 'drawing-1' },
//     //     name: 'drawing name',
//     //   };

//     //   fixture.detectChanges();

//     //   component.downloadPreviousVersion(e);
//     //   fixture.detectChanges();
//     //   tick(100);
//     //   expect(stateService.exportDrawings).toHaveBeenCalledWith(['drawing-1'], 'drawing name');
//     // }));

//     // it('should only export digital drawings', () => {
//     //   createComponent();
//     //   component.drawings = [
//     //     { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
//     //     { id: 'drawing-2', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
//     //     { id: 'drawing-3', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
//     //     { id: 'drawing-4', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
//     //   ] as GridRowDrawing[];
//     //   component.mepGrid = <any>{
//     //     dxGrid: <any>{
//     //       instance: <any>{
//     //         getSelectedRowKeys: () => ['drawing-1', 'drawing-2'],
//     //       },
//     //     },
//     //   };
//     //   component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1', 'drawing-2'];
//     //   fixture.detectChanges();

//     //   component.download();
//     //   fixture.detectChanges();

//     //   expect(stateService.exportDrawings).toHaveBeenCalledWith(['drawing-1'], undefined);
//     // });

//     // it('should keep track of export in progress', fakeAsync(() => {
//     //   let resolvePromise;
//     //   const promise = new Promise<void>((resolve) => {
//     //     resolvePromise = resolve;
//     //   });
//     //   (stateService.exportDrawings as jasmine.Spy).and.callFake(() => promise);
//     //   drawingsFacade.busy$ = of(false);

//     //   createComponent();
//     //   component.drawings = [
//     //     { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
//     //   ] as GridRowDrawing[];
//     //   component.mepGrid = {
//     //     dxGrid: {
//     //       instance: {
//     //         getSelectedRowKeys: () => ['drawing-1'],
//     //       },
//     //     },
//     //   } as MEPGridComponent;
//     //   component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1'];
//     //   fixture.detectChanges();

//     //   component.ngOnInit();
//     //   let isBusy = false;
//     //   const sub = component.isBusy$.subscribe((busy) => {
//     //     isBusy = busy;
//     //   });

//     //   try {
//     //     tick();
//     //     expect(isBusy).toBe(false);

//     //     component.download();
//     //     expect(isBusy).toBe(true);

//     //     tick();
//     //     expect(isBusy).toBe(true);

//     //     resolvePromise();
//     //     tick();
//     //     expect(isBusy).toBe(false);
//     //   } finally {
//     //     sub.unsubscribe();
//     //   }
//     // }));

//     // it('should log error and reset progress', (done) => {
//     //   (stateService.exportDrawings as jasmine.Spy).and.callFake(() => Promise.reject());
//     //   createComponent();
//     //   // component.drawings = [
//     //   //   { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
//     //   //   { id: 'drawing-2', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
//     //   //   { id: 'drawing-3', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
//     //   //   { id: 'drawing-4', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
//     //   // ] as GridRowDrawing[];
//     //   // component.mepGrid = {
//     //   //   dxGrid: {
//     //   //     instance: {
//     //   //       getSelectedRowKeys: () => ['drawing-1'],
//     //   //     },
//     //   //   },
//     //   // } as MEPGridComponent;
//     //   // component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1'];
//     //   // fixture.detectChanges();

//     //   const e = {
//     //     data: { id: 'drawing-1' },
//     //     name: 'drawing name',
//     //   };

//     //   component.downloadPreviousVersion(e);

//     //   // asserting after timeout to let the promise reject
//     //   setTimeout(() => {
//     //     expect(toastService.error).toHaveBeenCalledWith('drawings.drawingExportError');
//     //     component.isBusy$.pipe(take(1)).subscribe((isBusy) => {
//     //       expect(isBusy).toBe(false);
//     //       done();
//     //     });
//     //   });
//     // });
//   // });
});
