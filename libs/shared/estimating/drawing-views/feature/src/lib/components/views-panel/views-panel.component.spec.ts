import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ViewsFacade, ViewsService } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockDirectives, MockService } from 'ng-mocks';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { ExtendedView } from '../../models/extended-view';
import { ViewsPanelComponent } from './views-panel.component';

describe('ViewsPanelComponent', () => {
  let component: ViewsPanelComponent;
  let fixture: ComponentFixture<ViewsPanelComponent>;
  let canvasManager: CanvasManager;
  let drawingsApi: DrawingsApi;
  let toastService: MepToastService;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let viewsSubject: BehaviorSubject<View[]>;
  let drawingsSignal: WritableSignal<Drawing[]>;

  const allDrawingsMockData: Drawing[] = [
    {
      id: 'id1',
      name: 'DrawingName1',
      numberText: 'E1.1',
    } as Drawing,
    {
      id: 'id2',
      name: 'DrawingName2',
    } as Drawing,
    {
      id: 'id3',
      name: 'DrawingName3',
    } as Drawing,
  ];

  const allViewsMockData = [
    {
      id: '4910c67d-2d5c-467b-b72d-d7b0fad8df01',
      viewport: {
        a: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: new Date('2022-04-19T09:13:29.424Z'),
      name: 'name 1',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      annotationGroupId: null,
      drawingId: 'id1',
      estimateJobId: 'estimate-job-id',
    },
    {
      id: '12032acd-5261-4957-b5cc-2ec2b2cce42a',
      viewport: {
        a: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: new Date('2022-04-19T09:13:37.788Z'),
      name: 'name 2',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      annotationGroupId: null,
      drawingId: 'id1',
      estimateJobId: 'estimate-job-id',
    },
    {
      id: '6f431d06-a79a-4ca7-b252-60763e15580b',
      viewport: {
        a: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: new Date('2022-04-19T09:13:40.846Z'),
      name: 'NAME 3',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      annotationGroupId: null,
      drawingId: 'id1',
      estimateJobId: 'estimate-job-id',
    },
    {
      id: '1',
      viewport: {
        a: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: new Date('2022-04-19T09:13:40.846Z'),
      name: '@Name',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      annotationGroupId: null,
      drawingId: 'id2',
      estimateJobId: 'estimate-job-id',
    },
    {
      id: '2',
      viewport: {
        a: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: new Date('2022-04-19T09:13:40.846Z'),
      name: '4Name',
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      annotationGroupId: null,
      drawingId: 'id2',
      estimateJobId: 'estimate-job-id',
    },
    {
      id: 'linked 1',
      viewport: {
        a: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: new Date('2022-04-19T09:13:40.846Z'),
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      annotationGroupId: null,
      drawingId: 'id3',
      estimateJobId: 'estimate-job-id',
    },
    {
      id: 'linked 2',
      viewport: {
        a: 0.7257346393588602,
        tx: 502.139804096171,
        ty: 353.06990204808548,
      },
      creationDate: new Date('2022-04-19T09:13:40.846Z'),
      userId: 'a2aa299d-796d-4aed-904e-eb1266fcb55f',
      userName: 'protract or1',
      annotationGroupId: null,
      drawingId: 'id3',
      estimateJobId: 'estimate-job-id',
    },
  ];

  beforeEach(() => {
    jest.resetAllMocks();

    viewsSubject = new BehaviorSubject<View[]>([]);
    drawingsSignal = signal<Drawing[]>([]);

    canvasManager = MockService(CanvasManager);
    jest.spyOn(canvasManager, 'getViewportTransform').mockReturnValue([11, 22, 33, 44, 55, 66]);

    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings$: of([]),
      allActiveDrawings: drawingsSignal,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      setNextDrawingViewport: jest.fn().mockName('SharedGraphicalTakeoffApi.setNextDrawingViewport'),
    });

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    const viewsFacadeStub = {
      allViews$: viewsSubject.asObservable(),
      loadViewsForEstimate: jest.fn(),
      loaded$: of(false),
      createPinnedView: jest.fn(),
      deletePinnedView: jest.fn(),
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
        provideZoneChangeDetection(),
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
    it('should call loadViewsForEstimate on init', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      expect(viewsFacade.loadViewsForEstimate).toHaveBeenCalled();
    });

    it('should map views to include drawingName and drawingNumber from drawings', () => {
      // Arrange
      viewsSubject.next([
        { id: 'view1', name: 'View1', drawingId: 'drawing1' } as View,
        { id: 'view2', name: 'View2', drawingId: 'non-existent' } as View,
      ]);
      drawingsSignal.set([{ id: 'drawing1', name: 'First Drawing' } as Drawing]);

      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      const result = component.filteredViews();
      expect(result).toEqual([
        { id: 'view1', name: 'View1', drawingId: 'drawing1', drawingName: 'First Drawing', drawingNumber: '' },
        { id: 'view2', name: 'View2', drawingId: 'non-existent', drawingName: '', drawingNumber: '' },
      ]);
    });

    it('should set drawingNumber when the drawing has a numberText', () => {
      // Arrange
      viewsSubject.next([
        { id: 'view1', name: 'View1', drawingId: 'drawing1' } as View,
        { id: 'view2', name: 'View2', drawingId: 'drawing2' } as View,
      ]);
      drawingsSignal.set([
        { id: 'drawing1', name: 'Floor Plan', numberText: 'E1.1' } as Drawing,
        { id: 'drawing2', name: 'Roof Plan' } as Drawing,
      ]);

      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      const result = component.filteredViews();
      expect(result[0].drawingNumber).toBe('E1.1');
      expect(result[0].drawingName).toBe('Floor Plan');
      expect(result[1].drawingNumber).toBe('');
      expect(result[1].drawingName).toBe('Roof Plan');
    });

    it('should set drawingNumber to empty string when numberText is empty', () => {
      // Arrange
      viewsSubject.next([{ id: 'view1', name: 'View1', drawingId: 'drawing1' } as View]);
      drawingsSignal.set([{ id: 'drawing1', name: 'Floor Plan', numberText: '' } as Drawing]);

      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      expect(component.filteredViews()[0].drawingNumber).toBe('');
      expect(component.filteredViews()[0].drawingName).toBe('Floor Plan');
    });

    it('should set drawingName and drawingNumber to empty string when drawing is not found', () => {
      // Arrange
      viewsSubject.next([{ id: 'view1', name: 'View1', drawingId: 'non-existent' } as View]);
      drawingsSignal.set([]);

      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      expect(component.filteredViews()[0].drawingName).toBe('');
      expect(component.filteredViews()[0].drawingNumber).toBe('');
    });
  });

  describe('saveViewForm', () => {
    it('should be initialized with a name control', () => {
      expect(component.saveViewForm).toBeTruthy();
      expect(component.saveViewForm.get('name')).toBeTruthy();
      expect(component.saveViewForm.value).toEqual({ name: null });
    });

    describe('form status', () => {
      it('should be invalid and have view name required error when input is null', fakeAsync(() => {
        const viewName = component.saveViewForm.get('name');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();

        expect(viewName.value).toBeNull();
        expect(viewName.errors).toEqual({ required: true });
        expect(component.saveViewForm.status).toEqual('INVALID');
      }));

      it('should be invalid and have view name duplicate error when async validator errors exists', fakeAsync(() => {
        const nameControl = component.saveViewForm.get('name');
        nameControl.setAsyncValidators(() => of({ duplicate: true }));
        component.saveViewForm.get('name').setValue('test123');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();

        expect(nameControl.errors).toEqual({ duplicate: true });
        expect(component.saveViewForm.status).toEqual('INVALID');
      }));

      it('should be valid and have no errors when unique input is given', fakeAsync(() => {
        jest.spyOn(component, 'onSubmit').mockImplementation(jest.fn());
        const nameControl = component.saveViewForm.get('name');
        nameControl.setAsyncValidators(() => of(null));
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
        nameControl.setAsyncValidators(() => of({ duplicate: true }));
        component.saveViewForm.get('name').setValue('test123');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();

        expect(onSubmitSpy).not.toHaveBeenCalled();
      }));

      it('should not be called if form is pending', () => {
        const onSubmitSpy = jest.spyOn(component, 'onSubmit');

        component.saveViewForm.markAsPending();
        component.formSubmitted$.next(true);

        expect(component.saveViewForm.status).toEqual('PENDING');
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });

      it('should be called if form is valid', fakeAsync(() => {
        const onSubmitSpy = jest.spyOn(component, 'onSubmit');
        const nameControl = component.saveViewForm.get('name');
        nameControl.setAsyncValidators(() => of(null));
        component.saveViewForm.get('name').setValue('test123');

        const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
        buttonElement.nativeElement.click();
        flush();

        expect(onSubmitSpy).toHaveBeenCalled();
      }));

      it('should get the current viewport from canvasManager and populate the submitted model', () => {
        const viewsFacade = TestBed.inject(ViewsFacade);
        jest.spyOn(viewsFacade, 'createPinnedView');
        fixture.componentRef.setInput('drawingId', 'drawing-id');
        fixture.componentRef.setInput('estimateJobId', 'estimate-job-id');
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

  describe('filteredViews', () => {
    const setFilterQuery = (value: string) => {
      const filterInput = fixture.debugElement.query(By.css('#viewFilter')).nativeElement as HTMLInputElement;
      filterInput.value = value;
      filterInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    const setupWithAllViews = () => {
      viewsSubject.next(allViewsMockData);
      drawingsSignal.set(allDrawingsMockData);
      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    };

    it('should return all pinned views in alphabetical order with their associated drawing name if no filter is applied', () => {
      setupWithAllViews();
      setFilterQuery('');

      const expected = [
        { ...allViewsMockData[3], drawingName: 'DrawingName2', drawingNumber: '' },
        { ...allViewsMockData[4], drawingName: 'DrawingName2', drawingNumber: '' },
        { ...allViewsMockData[0], drawingName: 'DrawingName1', drawingNumber: 'E1.1' },
        { ...allViewsMockData[1], drawingName: 'DrawingName1', drawingNumber: 'E1.1' },
        { ...allViewsMockData[2], drawingName: 'DrawingName1', drawingNumber: 'E1.1' },
      ] as ExtendedView[];

      const result = component.filteredViews();
      expect(result.length).toEqual(5);
      expect(result).toEqual(expected);
    });

    it('should return only one result on specific filter query', () => {
      setupWithAllViews();
      setFilterQuery('name 1');

      const result = component.filteredViews();
      expect(result.length).toEqual(1);
      expect(result[0].name).toBe('name 1');
    });

    it('should return multiple results on unspecific filter query (case insensitive)', () => {
      setupWithAllViews();
      setFilterQuery('name');

      const result = component.filteredViews();
      expect(result.length).toEqual(5);
      expect(result[0].name).toBe('@Name');
      expect(result[1].name).toBe('4Name');
      expect(result[2].name).toBe('name 1');
      expect(result[3].name).toBe('name 2');
      expect(result[4].name).toBe('NAME 3');
    });

    it('should return no views if filter query yields no results', () => {
      setupWithAllViews();
      setFilterQuery('invalid');

      const result = component.filteredViews();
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
      jest.spyOn(component, 'onSubmit').mockImplementation(jest.fn());
      const viewsService = TestBed.inject(ViewsService);
      jest.spyOn(viewsService, 'getViewNameExists').mockReturnValue(of(false));
      component.saveViewForm.get('name').setValue('test123');

      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();
      flush();

      const viewName = component.saveViewForm.get('name');
      expect(viewName.errors).toEqual(null);
    }));

    it('should return null when getViewNameExists emits an error', fakeAsync(() => {
      jest.spyOn(component, 'onSubmit').mockImplementation(jest.fn());
      const viewsService = TestBed.inject(ViewsService);
      jest.spyOn(viewsService, 'getViewNameExists').mockReturnValue(throwError(() => new Error('network error')));
      component.saveViewForm.get('name').setValue('test123');

      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();
      flush();

      const viewName = component.saveViewForm.get('name');
      expect(viewName.errors).toBeNull();
    }));
  });

  describe('deletePinnedView', () => {
    it('should delete the pinned view', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      jest.spyOn(viewsFacade, 'deletePinnedView');
      fixture.componentRef.setInput('drawingId', 'drawing-id');

      const view: View = {
        id: 'dummy-id',
        drawingId: 'drawing-id',
        viewport: { a: 0, tx: 0, ty: 0 },
        estimateJobId: '',
      };
      component.deletePinnedView(view);

      expect(viewsFacade.deletePinnedView).toHaveBeenCalledWith(view);
      expect(toastService.success).toHaveBeenCalledWith('sharedViews.deleteDialog.viewDeleted');
    });
  });

  describe('selectPinnedView', () => {
    it('should set selectedPinnedView and call setNextDrawingViewport on sharedGraphicalTakeoffApi', () => {
      const view: ExtendedView = {
        id: allViewsMockData[0].id,
        viewport: allViewsMockData[0].viewport,
        estimateJobId: allViewsMockData[0].estimateJobId,
        drawingId: allViewsMockData[0].drawingId,
        name: allViewsMockData[0].name,
        drawingName: '',
        drawingNumber: '',
      };
      component.selectPinnedView(view);

      expect(component.selectedPinnedView()).toEqual(view);
      expect(sharedGraphicalTakeoffApi.setNextDrawingViewport).toHaveBeenCalledWith({
        drawingId: view.drawingId,
        viewport: view.viewport,
      });
    });
  });
});
