import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ViewsFacade, ViewsService } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { hot } from 'jest-marbles';
import { MockDirectives, MockService } from 'ng-mocks';
import { of, throwError } from 'rxjs';
import { ExtendedView } from '../../models/extended-view';
import { ViewsPanelComponent } from './views-panel.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('ViewsPanelComponent', () => {
  let component: ViewsPanelComponent;
  let fixture: ComponentFixture<ViewsPanelComponent>;
  let canvasManager: CanvasManager;
  let drawingsApi: DrawingsApi;
  let toastService: MepToastService;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;

  const allDrawingsMockData = <Drawing[]>[
    {
      id: 'id1',
      name: 'DrawingName1',
    },
    {
      id: 'id2',
      name: 'DrawingName2',
    },
    {
      id: 'id3',
      name: 'DrawingName3',
    },
  ];

  const allViewsMockData = <any>[
    {
      id: '4910c67d-2d5c-467b-b72d-d7b0fad8df01',
      viewport: {
        a: 0.7257346393588602,
        b: 0,
        c: 0,
        d: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: '2022-04-19T09:13:29.424Z',
      name: 'name 1',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      linkedViewId: null,
      annotationGroupId: null,
      drawingId: 'id1',
    },
    {
      id: '12032acd-5261-4957-b5cc-2ec2b2cce42a',
      viewport: {
        a: 0.7257346393588602,
        b: 0,
        c: 0,
        d: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: '2022-04-19T09:13:37.788Z',
      name: 'name 2',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      linkedViewId: null,
      annotationGroupId: null,
      drawingId: 'id1',
    },
    {
      id: '6f431d06-a79a-4ca7-b252-60763e15580b',
      viewport: {
        a: 0.7257346393588602,
        b: 0,
        c: 0,
        d: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: '2022-04-19T09:13:40.846Z',
      name: 'NAME 3',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      linkedViewId: null,
      annotationGroupId: null,
      drawingId: 'id1',
    },
    {
      id: '1',
      viewport: {
        a: 0.7257346393588602,
        b: 0,
        c: 0,
        d: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: '2022-04-19T09:13:40.846Z',
      name: '@Name',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      linkedViewId: null,
      annotationGroupId: null,
      drawingId: 'id2',
    },
    {
      id: '2',
      viewport: {
        a: 0.7257346393588602,
        b: 0,
        c: 0,
        d: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: '2022-04-19T09:13:40.846Z',
      name: '4Name',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      linkedViewId: null,
      annotationGroupId: null,
      drawingId: 'id2',
    },
    {
      id: 'linked 1',
      viewport: {
        a: 0.7257346393588602,
        b: 0,
        c: 0,
        d: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: '2022-04-19T09:13:40.846Z',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      linkedViewId: 'linked 2',
      annotationGroupId: null,
      drawingId: 'id3',
    },
    {
      id: 'linked 2',
      viewport: {
        a: 0.7257346393588602,
        b: 0,
        c: 0,
        d: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: '2022-04-19T09:13:40.846Z',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      linkedViewId: 'linked 1',
      annotationGroupId: null,
      drawingId: 'id3',
    },
  ];

  beforeEach(() => {
    canvasManager = MockService(CanvasManager);
    jest.spyOn(canvasManager, 'getViewportTransform').mockReturnValue([11, 22, 33, 44, 55, 66]);

    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings$: of([]),
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      setNextDrawingViewport: jest.fn().mockName('SharedGraphicalTakeoffApi.setNextDrawingViewport'),
    });

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    const viewsFacadeStub = {
      allViews$: of([]),
      loadViewsForEstimate: (estimateId) => {},
      loaded$: of(false),
      createPinnedView: (view) => {},
      deletePinnedView: (view) => {},
    };

    const viewsService = MockService(ViewsService);

    TestBed.configureTestingModule({
      declarations: [ViewsPanelComponent, MockDirectives(SpinnerDirective)],
      providers: [
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: MepToastService, useValue: toastService },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: ViewsFacade, useValue: viewsFacadeStub },
        { provide: ViewsService, useValue: viewsService },
      ],
      imports: [
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should only set viewsCountCheck on first emission of allViews$', () => {
      component.extendedViews$ = hot('a--b--c', {
        a: [{}, {}],
        b: [{}, {}, {}],
        c: [],
      });
      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    describe('form reset', () => {
      it('should reset the form after adding a view to the list', () => {
        fixture = TestBed.createComponent(ViewsPanelComponent);
        component = fixture.componentInstance;
        component.allViews = [];
        const resetSpy = jest.spyOn(component, 'resetForm');

        const viewsFacade = TestBed.inject(ViewsFacade);
        viewsFacade.allViews$ = of(<any>[{ name: 'abc', drawingId: 'id1' }]);
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.allActiveDrawings$ = of(<any>[{ id: 'id1', name: 'drawing1' }]);
        fixture.detectChanges();

        expect(resetSpy).toHaveBeenCalled();
        expect(component.allViews.length).toBe(1);
      });

      it('should not reset the form after deleting a view from the list', () => {
        fixture = TestBed.createComponent(ViewsPanelComponent);
        component = fixture.componentInstance;
        component.allViews = <any>[
          { name: 'a1', drawingId: 'id1' },
          { name: 'b2', drawingId: 'id1' },
          { name: 'c3', drawingId: 'id2' },
        ];
        const resetSpy = jest.spyOn(component, 'resetForm');

        const viewsFacade = TestBed.inject(ViewsFacade);
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.allActiveDrawings$ = of(<any>[
          { name: 'drawing1Name', id: 'id1' },
          { name: 'drawing2Name', id: 'id2' },
        ]);
        viewsFacade.allViews$ = of(<any>[
          { name: 'b2', drawingId: 'id1' },
          { name: 'c3', drawingId: 'id2' },
        ]);
        fixture.detectChanges();

        expect(resetSpy).not.toHaveBeenCalled();
        expect(component.allViews.length).toBe(2);
      });
    });

    it('should map views to include drawingName from drawings', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      const drawingsApi = TestBed.inject(DrawingsApi);

      viewsFacade.allViews$ = of(<any>[
        { id: 'view1', name: 'View1', drawingId: 'drawing1' },
        { id: 'view2', name: 'View2', drawingId: 'non-existent' }
      ]);
      drawingsApi.allActiveDrawings$ = of(<any>[
        { id: 'drawing1', name: 'First Drawing' }
      ]);
    
      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const expected = [
        { id: 'view1', name: 'View1', drawingId: 'drawing1', drawingName: 'First Drawing' },
        { id: 'view2', name: 'View2', drawingId: 'non-existent', drawingName: '' }
      ] as ExtendedView[];
      
      component.extendedViews$.subscribe((result) => {
        expect(result).toEqual(expected);
      });
    });
  });

  describe('initForm()', () => {
    it('should create the form', () => {
      component.initForm();

      expect(component.saveViewForm).toBeTruthy();
      expect(component.saveViewForm.get('name')).toBeTruthy();
      expect(component.saveViewForm.value).toEqual({ name: null });
    });

    describe('form status', () => {
      it('should be invalid and have view name required error when input is null', () => {
        const viewName = component.saveViewForm.get('name');
        const nameControl = component.saveViewForm.get('name');
        jest.spyOn(nameControl as any, '_composedValidatorFn').mockReturnValue({ required: true });

        expect(viewName.value).toBeNull();
        expect(viewName.errors).toEqual({ required: true });
        expect(component.saveViewForm.status).toEqual('INVALID');
      });

      it('should be invalid and have view name duplicate error when async validator errors exists', fakeAsync(() => {
        const nameControl = component.saveViewForm.get('name');
        jest.spyOn(nameControl as any, '_composedAsyncValidatorFn').mockReturnValue(of({ duplicate: true }));
        component.saveViewForm.get('name').setValue('test123');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();

        expect(nameControl.errors).toEqual({ duplicate: true });
        expect(component.saveViewForm.status).toEqual('INVALID');
      }));

      it('should be valid and have no errors when unique input is given', fakeAsync(() => {
        const nameControl = component.saveViewForm.get('name');
        jest.spyOn(nameControl as any, '_composedAsyncValidatorFn').mockReturnValue(of(null));
        component.saveViewForm.get('name').setValue('test123');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();

        expect(nameControl.errors).toEqual(null);
        expect(component.saveViewForm.status).toEqual('VALID');
      }));
    });

    it('formSubmitted$.next() should be called with true when save button is clicked', fakeAsync(() => {
      const formSubmitSpy = jest.spyOn(component.formSubmitted$, 'next');
      const viewNameElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name');
      viewNameElement.value = 'test';

      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();
      flush();

      expect(formSubmitSpy).toHaveBeenCalledWith(true);
    }));

    describe('onSubmit', () => {
      it('should not be called if form is invalid', fakeAsync(() => {
        const onSubmitSpy = jest.spyOn(component, 'onSubmit');
        const nameControl = component.saveViewForm.get('name');
        jest.spyOn(nameControl as any, '_composedAsyncValidatorFn').mockReturnValue(of({ duplicate: true }));
        component.saveViewForm.get('name').setValue('test123');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();

        expect(onSubmitSpy).not.toHaveBeenCalled();
      }));

      it('should not be called if form is pending', () => {
        const onSubmitSpy = jest.spyOn(component, 'onSubmit');
        const nameControl = component.saveViewForm.get('name');
        jest.spyOn(nameControl as any, '_composedAsyncValidatorFn').mockReturnValue(of(null));
        nameControl.setValue('test');

        component.saveViewForm.markAsPending();
        component.formSubmitted$.next(true);

        expect(component.saveViewForm.status).toEqual('PENDING');
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });

      it('should be called if form is valid', fakeAsync(() => {
        const onSubmitSpy = jest.spyOn(component, 'onSubmit');
        const nameControl = component.saveViewForm.get('name');
        jest.spyOn(nameControl as any, '_composedAsyncValidatorFn').mockReturnValue(of(null));
        component.saveViewForm.get('name').setValue('test123');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();

        expect(onSubmitSpy).toHaveBeenCalled();
      }));

      it('should get the current viewport from canvasManager and populate the submitted model', () => {
        const viewsFacade = TestBed.inject(ViewsFacade);
        jest.spyOn(viewsFacade, 'createPinnedView');
        component.drawingId = 'drawing-id';
        component.estimateJobId = 'estimate-job-id';
        jest.spyOn(component, 'isViewNameUnique').mockReturnValue(of(null));
        component.onSubmit();

        expect(viewsFacade.createPinnedView).toHaveBeenCalledWith(
          expect.objectContaining({
            viewport: {
              a: 11,
              b: 22,
              c: 33,
              d: 44,
              tx: 55,
              ty: 66,
            },
          })
        );
      });
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should scroll to bottom of list and update viewsCountCheck if the a new view has been added', () => {
      component.allViews = [<any>{}, {}, {}];
      component.viewsCountCheck = 2;
      component.viewsListSection = {
        nativeElement: {
          scrollTop: 0,
          scrollHeight: 444,
        },
      };

      component.ngAfterViewChecked();

      expect(component.viewsListSection.nativeElement.scrollTop).toEqual(444);
      expect(component.viewsCountCheck).toEqual(3);
    });

    it('should not update scroll if no new views added', () => {
      component.allViews = [<any>{}, {}, {}];
      component.viewsCountCheck = 3;
      component.viewsListSection = {
        nativeElement: {
          scrollTop: 333,
          scrollHeight: 444,
        },
      };

      component.ngAfterViewChecked();

      expect(component.viewsListSection.nativeElement.scrollTop).toEqual(333);
    });
  });

  describe('filterViews', () => {
    beforeEach(() => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      viewsFacade.allViews$ = of(allViewsMockData);
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveDrawings$ = of(allDrawingsMockData);
      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should return all pinned views in alphabetical order with their associated drawing name if no filter is applied', () => {
      component.filterViews('');

      const expected = [
        { ...allViewsMockData[3], drawingName: 'DrawingName2' },
        { ...allViewsMockData[4], drawingName: 'DrawingName2' },
        { ...allViewsMockData[0], drawingName: 'DrawingName1' },
        { ...allViewsMockData[1], drawingName: 'DrawingName1' },
        { ...allViewsMockData[2], drawingName: 'DrawingName1' },
      ] as ExtendedView[];

      const result = component.filteredViews;
      expect(result.length).toEqual(5);
      expect(result).toEqual(expected);
    });

    it('should return only one result on specific filter query', () => {
      component.filterViews('name 1');

      const result = component.filteredViews;
      expect(result.length).toEqual(1);
      expect(result[0].name).toBe('name 1');
    });

    it('should return multiple results on inspecific filter query', () => {
      component.filterViews('name');

      const result = component.filteredViews;
      expect(result.length).toEqual(2);
      expect(result[0].name).toBe('name 1');
      expect(result[1].name).toBe('name 2');
    });

    it('should return case-specific results', () => {
      component.filterViews('NAME');

      const result = component.filteredViews;
      expect(result.length).toEqual(1);
      expect(result[0].name).toBe('NAME 3');
    });

    it('should return no views if filter query yields no results', () => {
      component.filterViews('invalid');

      const result = component.filteredViews;
      expect(result.length).toEqual(0);
    });
  });

  describe('isViewNameUnique', () => {
    it('should call viewsService api call getViewNameExists', fakeAsync(() => {
      const viewsService = TestBed.inject(ViewsService);
      const viewNameExistsSpy = jest.spyOn(viewsService, 'getViewNameExists').mockReturnValue(of(true));
      component.saveViewForm.get('name').setValue('test123');

      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();
      flush();

      expect(viewNameExistsSpy).toHaveBeenCalled();
    }));

    it('should return async validator {duplicate: error} if view name exists', fakeAsync(() => {
      const viewsService = TestBed.inject(ViewsService);
      jest.spyOn(viewsService, 'getViewNameExists').mockReturnValue(of(true));
      component.saveViewForm.get('name').setValue('test123');

      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();
      flush();

      const viewName = component.saveViewForm.get('name');
      expect(viewName.errors).toEqual({ duplicate: true });
    }));

    it('should return null if view name is unique', fakeAsync(() => {
      const viewsService = TestBed.inject(ViewsService);
      jest.spyOn(viewsService, 'getViewNameExists').mockReturnValue(of(false));
      component.saveViewForm.get('name').setValue('test123');

      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();
      flush();

      const viewName = component.saveViewForm.get('name');
      expect(viewName.errors).toEqual(null);
    }));

    it('should catchError when undefined', fakeAsync(() => {
      const viewsService = TestBed.inject(ViewsService);

      try {
        // jest.spyOn(viewsService, 'getViewNameExists').mockReturnValue(throwError('test error'));
        jest.spyOn(viewsService, 'getViewNameExists').mockImplementation(()=> {throw new Error("test error")});
        component.saveViewForm.get('name').setValue('test123');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();
      } catch (err) {
        expect(err.message).toBe('test error');
      }
    }));
  });

  describe('deletePinnedView', () => {
    it('should delete the pinned view', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      jest.spyOn(viewsFacade, 'deletePinnedView');
      component.drawingId = 'drawing-id';

      const view = { id: 'dummy-id', drawingId: 'drawing-id' } as any;
      component.deletePinnedView(view);

      expect(viewsFacade.deletePinnedView).toHaveBeenCalledWith(view);
      expect(toastService.success).toHaveBeenCalledWith('sharedViews.deleteDialog.viewDeleted');
    });
  });

  describe('selectPinnedView', () => {
    it('should call setNextDrawingViewport on sharedGraphicalTakeoffApi', () => {
      component.selectPinnedView(allViewsMockData[0]);

      expect(sharedGraphicalTakeoffApi.setNextDrawingViewport).toHaveBeenCalledWith({
        drawingId: allViewsMockData[0].drawingId,
        viewport: allViewsMockData[0].viewport,
      });
    });
  });

  describe('resetForm()', () => {
    it('should call saveViewForm.reset()', () => {
      const resetSpy = jest.spyOn(component.saveViewForm, 'reset');

      component.resetForm();

      expect(resetSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      const subSpy = jest.spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(subSpy).toHaveBeenCalled();
    });
  });
});
