import { Component, Directive, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { DxPopupTestDoubleComponent} from '@hcworkspace/devextreme-test-doubles';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingListModel } from '@hcworkspace/shared/drawings/feature';
import { DrawingsCanvasBaseComponent } from './drawings-canvas-base.component';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';

describe('DrawingsCanvasBaseComponent', () => {
  let component: DrawingsCanvasBaseComponent;
  let fixture: ComponentFixture<DrawingsCanvasBaseComponent>;
  let stateServiceStub: StateService;
  let annotationsFacadeStub: AnnotationsFacade;

  @Directive({ selector: '[dxTemplate]'})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  @Component({ selector: 'mep-drawing-tab', template: '' })
  class MockDrawingTabComponent {
    @Input() drawings: any[];
    @Input() allScales: any[] = [];
    @Input() selectedDrawing: any;
    @Input() uploadHeaders: any;
    @Input() uploadUrl: any;
    @Input() drawingsAndConversions: [];
    @Input() isDisabled;
    @Output() fileUploadComplete: EventEmitter<any> = new EventEmitter<any>();
    @Output() fileUploadError: EventEmitter<any> = new EventEmitter<any>();
  }

  beforeEach(async () => {

    stateServiceStub = <any>{
      accessToken$: of(),
      selectedEstimateId$: of(),
      userId$: of(),
      lcFeatures$: of(),
      allDrawings$: of([
        {
          id: 'mockDrawingId1',
          name: 'MockSVGDrawing',
          order: 1,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId3',
          name: 'MockSVGDrawing3',
          order: 3,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId2',
          name: 'MockSVGDrawing2',
          order: 2,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId4',
          name: 'MockSVGDrawing4',
          order: 3,
          isDigitalDrawing: true,
        },
      ]),
      allScales$: of([]),
      selectedDrawing$: of({
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: 'scale1',
          name: "1' = 10 feet",
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
          order: 200,
        },
      }),
      convertingDrawings$: of([
        {
          id: 'conversionDrawingAbc123',
          name: 'Mock Conversion Drawing',
          isConverting: true,
          isDigitalDrawing: true,
        },
      ]),
      drawingsConvertURI: EMPTY,

      clearSession() { },
      convertDrawing() { },
      canDeleteDrawing() { },
      deleteDrawing() { },
      selectDrawing() { }
    };

    annotationsFacadeStub = <any>{
      flattenedAnnotations$: of([]),
      currentAnnotation$: of(),

    };
    await TestBed.configureTestingModule({
      declarations: [DrawingsCanvasBaseComponent, MockDrawingTabComponent, DxPopupTestDoubleComponent, DxTemplateStubDirective],
      imports:[TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('created with defaults', () => {

    it('should call convertDrawing on drawingUploadComplete', () => {
      const stateService = TestBed.inject(StateService);
      const convertDrawingSpy = spyOn(stateService, 'convertDrawing').and.callThrough();
      component.onDrawingUploadComplete(<any>{ response: { convertId: '123' }, file: { name: 'test-file' } });
      fixture.detectChanges();
      expect(convertDrawingSpy).toHaveBeenCalled();
    });

    it('should call clearSession on drawingUploadFailed when http status is 401', () => {
      const stateService = TestBed.inject(StateService);
      const clearSessionSpy = spyOn(stateService, 'clearSession').and.callThrough();
      component.onDrawingUploadFailed(<any>{ httpStatus: 401 });
      fixture.detectChanges();
      expect(clearSessionSpy).toHaveBeenCalled();
    });

    it('should NOT call clearSession on drawingUploadFailed when http status is NOT 401', () => {
      const stateService = TestBed.inject(StateService);
      const clearSessionSpy = spyOn(stateService, 'clearSession').and.callThrough();
      component.onDrawingUploadFailed(<any>{ httpStatus: 200 });
      fixture.detectChanges();
      expect(clearSessionSpy).not.toHaveBeenCalled();
    });

    it('get headers$ should return the auth token', () => {
      const mockAuthObj = of({ Authorization: 'test-token' });
      const getHeaderSpy = spyOnProperty(component, 'headers$', 'get').and.returnValue(mockAuthObj);
      const headers = component.headers$;
      expect(headers).toEqual(mockAuthObj);
    });

    it('get uploadUrl() should return the upload url', () => {
      const uploadUrlSpy = spyOnProperty(component, 'uploadUrl', 'get').and.returnValue('mock-upload-url');
      const uploadUrl = component.uploadUrl;
      fixture.detectChanges();
      expect(uploadUrl).toEqual('mock-upload-url');
    });

    it('onDrawingSearchChanged() should update the observable containing the search text', () => {
      const expected = 'search123';
      component.onDrawingSearchChanged(expected);
      component.drawingSearchText$.subscribe((searchText) => {
        expect(searchText).toEqual(expected);
      });
    });

    it('should set the list of drawings including "conversion" drawings in ngOnInit', () => {
      fixture.componentInstance.drawingsAndConversions$.subscribe((combined) => {
        const found = combined.find((d) => d.isConverting === true);
        expect(combined.length).toEqual(5);
        expect(found.id).toEqual('conversionDrawingAbc123');
      });
    });

    it('should not break if allDrawings$ emits null', () => {
      const stateService = TestBed.inject(StateService);

      stateService.allDrawings$ = of(null);

      // Now create component
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    it('should set the selected estimate id on ngOnInit', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('Estimate123');
      component.selectedEstimateId = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.selectedEstimateId).toEqual('Estimate123');
    });

    it('should call stateService selectDrawing with first drawing if no drawing selected', () => {
      const stateService = TestBed.inject(StateService);

      spyOn(stateService, 'selectDrawing');

      stateService.selectedDrawing$ = of(null);

      // Now create component
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(stateService.selectDrawing).toHaveBeenCalledWith('mockDrawingId1');
    });

  });

  describe('list of drawings in dropdown', () => {
    it('should contain all drawings if search text is empty string', () => {
      const stateService = <any>TestBed.inject(StateService);
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 3, isDigitalDrawing: true },
      ]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings.length).toEqual(3);
      });
    });

    it('should contain only the drawings that match the search text', () => {
      const stateService = <any>TestBed.inject(StateService);
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 3, isDigitalDrawing: true },
      ]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('aBc');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings.length).toEqual(2);
        expect(drawings.some((d) => d.name === 'abc')).toEqual(true);
        expect(drawings.some((d) => d.name === 'def')).toEqual(false);
      });
    });

    it('should place the "No drawing" drawing at the head of the list', () => {
      const stateService = <any>TestBed.inject(StateService);
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings[0].name).toEqual('No drawing');
        expect(drawings[0].id).toEqual('noDrawingId');
      });
    });

    it('should select the first real drawing in the list if no selected drawing', () => {
      const stateService = <any>TestBed.inject(StateService);
      stateService.allDrawings$ = of([
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
      ]);
      stateService.selectedDrawing$ = of(null);
      spyOn(stateService, 'selectDrawing');

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('');
      fixture.detectChanges();

      expect(stateService.selectDrawing).toHaveBeenCalledWith('id1');
    });

    it('should select the "no drawing" item in the list if no selected drawing and no other options', () => {
      const stateService = <any>TestBed.inject(StateService);
      stateService.allDrawings$ = of([
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ]);
      stateService.selectedDrawing$ = of(null);
      spyOn(stateService, 'selectDrawing');

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('');
      fixture.detectChanges();

      expect(stateService.selectDrawing).toHaveBeenCalledWith('noDrawingId');
    });
  });

  describe('onselectedDrawingChanged', () => {
    it('should call selectDrawing from the drawingsFacade passing the id of the selectedDrawing', () => {

      const selectedDrawingChangedSpy = spyOn(component.selectedDrawingChanged, 'emit');
      const expected = { id: "id2", name: "abc" };
      component.onselectedDrawingChanged(expected);

      expect(selectedDrawingChangedSpy).toHaveBeenCalledWith(expected);
    });
  });

  describe('deleteDrawing', () => {
    it('should set isDeleteDialogVisible to false on calling onDeleteDialogHidden', () => {
      component.isDeleteDialogVisible = true;
      component.onDeleteDialogHidden(null);
      expect(component.isDeleteDialogVisible).toBe(false);
    });

    it('should set isDeleteDialogVisible to false on calling deleteDrawing', () => {
      const stateService = TestBed.inject(StateService);
      component.isDeleteDialogVisible = true;
      spyOn(stateService, 'deleteDrawing');
      component.deleteDrawing({ id: 'id' } as DrawingListModel);
      expect(component.isDeleteDialogVisible).toBe(false);
    });

    it('should set isRemoveDialogVisible to false on calling onRemoveDialogHidden', () => {
      component.isRemoveDialogVisible = true;
      component.onRemoveDialogHidden(null);
      expect(component.isRemoveDialogVisible).toBe(false);
    });

    it('should set drawingToDelete to null and activeAnnotations to null on calling deleteDrawing', () => {
      const stateService = TestBed.inject(StateService);
      const drawing = new DrawingListModel({ name: 'test' } as Drawing);
      spyOn(stateService, 'deleteDrawing');

      component.drawingToDelete = drawing;
      component.activeAnnotations = { id: "123456" };

      component.deleteDrawing({ id: 'id' } as DrawingListModel);

      expect(component.drawingToDelete).toBe(null);
      expect(component.activeAnnotations).toBe(null);
    });

    it('should set isDeleteDialogVisible to true if canDeleteDrawing is true', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(true));
      component.isDeleteDialogVisible = false;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.isDeleteDialogVisible).toBe(true);
    });

    it('should set isDeleteDialogVisible to false if canDeleteDrawing is false', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(false));
      component.isDeleteDialogVisible = false;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.isDeleteDialogVisible).toBe(false);
    });

    it('should set drawingToDelete if canDeleteDrawing is true', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(true));
      component.drawingToDelete = null;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.drawingToDelete).toEqual({ id: 'id' } as DrawingListModel);
    });

    it('should set isRemoveDialogVisible to true if canRemoveDrawing is false', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(false));
      fixture.detectChanges();
      component.isRemoveDialogVisible = false;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.isRemoveDialogVisible).toBe(true);
    });

    it('should set isRemoveDialogVisible to false if canDeleteDrawing is true', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(true));
      component.isRemoveDialogVisible = false;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.isRemoveDialogVisible).toBe(false);
    });
  });

  describe('isActiveTakeoff$', () => {
    it('should set isActiveTakeoff to true if currentAnnotation group has annotations', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.currentAnnotation$ = of(<any>{
        annotations: [{ id: 'test' }],
      });

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = false;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(true);
    }));

    it('should set isActiveTakeoff to false if currentAnnotation group has no annotations', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.currentAnnotation$ = of(<any>{
        annotations: [],
      });

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));

    it('should set isActiveTakeoff to false if currentAnnotation group is null', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.currentAnnotation$ = of(null);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));

    it('should set isActiveTakeoff to false if currentAnnotation group annotations is null', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.currentAnnotation$ = of(<any>{
        annotations: null
      });

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));
  });


});
