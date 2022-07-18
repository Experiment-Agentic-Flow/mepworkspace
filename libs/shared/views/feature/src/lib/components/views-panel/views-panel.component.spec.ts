import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { ViewsPanelComponent } from './views-panel.component';
import { MockDirectives, MockService } from 'ng-mocks';
import { ViewsFacade } from '@hcworkspace/shared/views/data-access';
import { ViewsService } from '@hcworkspace/shared/views/data-access';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Observable, of, Subject, throwError } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, View } from '@ngneat/transloco';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { By } from '@angular/platform-browser';
import { filter, startWith, switchMap, take, tap } from 'rxjs/operators';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { map } from 'jquery';

describe('ViewsPanelComponent', () => {
  let component: ViewsPanelComponent;
  let fixture: ComponentFixture<ViewsPanelComponent>;
  let canvasManager: CanvasManager;
  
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
    },
  ];

  beforeEach(async () => {
    canvasManager = MockService(CanvasManager);
    canvasManager.getViewportTransform = () => [11, 22, 33, 44, 55, 66];
    const viewsFacadeStub = {
      allViews$: of([]),
      loadViewsForEstimate: (estimateId) => {},
      loaded$: of(false),
      createPinnedView: (view) => {},
      deletePinnedView: (view) => {},
    };

    // const viewsServiceStub = {
    //   getViewNameExists: (drawingId: string, viewName: string) => {}
    // };

    const viewsService = MockService(ViewsService);

    // const formControl: FormControl = new FormControl();
    // const formBuilder: FormGroup = new FormGroup();

    await TestBed.configureTestingModule({
      declarations: [ViewsPanelComponent, MockDirectives(SpinnerDirective)],
      providers: [
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ViewsFacade, useValue: viewsFacadeStub },
        { provide: ViewsService, useValue: viewsService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
      imports: [ReactiveFormsModule, TranslocoTestingModule],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewsPanelComponent);
    component = fixture.componentInstance;
    // component.isViewNameUnique = jasmine.createSpy('isViewNameUnique')
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should only set viewsCountCheck on first emission of allViews$', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      viewsFacade.allViews$ = hot('a--b--c', {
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
        const resetSpy = spyOn(component, 'resetForm');

        const viewsFacade = TestBed.inject(ViewsFacade);
        viewsFacade.allViews$ = of(<any>[{ name: 'abc' }]);
        fixture.detectChanges();

        expect(resetSpy).toHaveBeenCalled();
        expect(component.allViews.length).toBe(1);
      });

      it('should not reset the form after deleting a view from the list', () => {
        fixture = TestBed.createComponent(ViewsPanelComponent);
        component = fixture.componentInstance;
        component.allViews = <any>[{ name: 'a1' }, { name: 'b2' }, { name: 'c3' }];
        const resetSpy = spyOn(component, 'resetForm');

        const viewsFacade = TestBed.inject(ViewsFacade);
        viewsFacade.allViews$ = of(<any>[{ name: 'b2' }, { name: 'c3' }]);
        fixture.detectChanges();

        expect(resetSpy).not.toHaveBeenCalled();
        expect(component.allViews.length).toBe(2);
      });
    });
  });

  describe('saveViewForm', () => {
    it('should be invalid and have view name required errors when input is null', () => {
      const viewName = component.saveViewForm.get('name');

      expect(viewName.value).toBeNull();
      expect(viewName.errors).toEqual({required: true});
      expect(component.saveViewForm.status).toEqual('INVALID');
    });

    fit('should be invalid have view name duplicate errors when async validator errors exists', fakeAsync(() => {
      // const viewNameElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name');
      // viewNameElement.value = 'test';

      // viewNameElement.dispatchEvent(new Event('input'));
      // component.saveViewForm.markAsDirty();
      // component.ngOnInit()

      spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<ValidationErrors>>of({ duplicate: true }));
      // component.saveViewForm.get('name').setValue('test')

      // fixture.detectChanges();

      // spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<ValidationErrors>>of({ duplicate: true }));
      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();

      // spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<ValidationErrors>>of({ duplicate: true }));
      flush();
      fixture.detectChanges();

      // flush();
      // fixture.whenStable().then(() => {
      //   tick(5000);
        const viewName = component.saveViewForm.get('name');
        // expect(viewName.value).not.toBeNull();
        expect(viewName.errors).toEqual({duplicate: true});
        expect(viewName.status).toEqual('INVALID');
      // });
    }));

    it('should be valid have no errors when input is given and unique', () => {
      const viewNameElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name');
      viewNameElement.value = 'test';
      viewNameElement.dispatchEvent(new Event('input'));
      // component.saveViewForm.markAsDirty();

      fixture.detectChanges();

      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();

      spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<null>>of(null));
      fixture.detectChanges();

      fixture.whenStable().then(() => {
        tick(5000);
        const viewName = component.saveViewForm.get('name');
        expect(viewName.value).not.toBeNull()
        expect(viewName.errors).toEqual(null)
        expect(component.saveViewForm.status).toEqual('VALID');
      });
    });

    afterAll(() => {TestBed.resetTestingModule()});
  });

  describe('formSubmitted', () => {
    it('should be called when save button is clicked', () => {
      const formSubmitSpy = spyOn(component.formSubmitted$, 'subscribe').and.callThrough();
      const viewNameElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name');
      viewNameElement.value = 'test';
      let statusVal;
      let someError;

      fixture.detectChanges();

      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();

      // const formSubmitObservable = component.formSubmitted$.subscribe(
      //   (value) => {
      //     statusVal = value;
      //   },
      //   (err) => {
      //     someError = err;
      //   }
      // )
      fixture.detectChanges();

      component.formSubmitted$ = new Subject<boolean>();
      component.formSubmitted$.next()
      fixture.whenStable().then(() => {
        tick(5000);
        expect(formSubmitSpy).toHaveBeenCalled();
      });

      // fixture.detectChanges();

      // expect(statusVal).toBeDefined;
      // expect(someError).toBeUndefined;
    });

    // it('should be called when "Enter" key is pressed', fakeAsync(() => {
    //   // const onSubmitSpy = spyOn(component, 'onSubmit');
    //   // component.saveViewForm.controls['name'].errors = null;
    //   const debugForm = fixture.debugElement.query(By.css('#submitViewForm'));
    //   const nativeForm = debugForm.nativeElement;

    //   nativeForm.dispatchEvent(new KeyboardEvent('submit', { key: 'Enter', code: '13' }));

    //   flush();
    //   // expect(onSubmitSpy).toHaveBeenCalled();
    // }));

    // const viewName: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name')//////////

    


    afterAll(() => {TestBed.resetTestingModule()});
  });

  describe('onSubmit', () => {
    // it('should not be called if form is invalid', fakeAsync(() => {
    //   const onSubmitSpy = spyOn(component, 'onSubmit');
    //   component.saveViewForm = <any>{
    //     status: 'INVALID',
    //   };
    //   // component.saveViewForm.markAsDirty();
    //   // fixture.detectChanges();
    //   component.formSubmitted$.next();
    //   fixture.detectChanges();
      
    //   // tick(5000);
    //   fixture.whenStable().then(() => {
    //     tick(5000);
    //     expect(onSubmitSpy).not.toHaveBeenCalled();
    //   });
    // }));

    // it('should not be called if form is pending', fakeAsync(() => {
    //   const onSubmitSpy = spyOn(component, 'onSubmit');
    //   component.saveViewForm = <any>{
    //     status: 'PENDING',
    //   };
    //   // component.saveViewForm.markAsDirty();
    //   // fixture.detectChanges();
    //   component.formSubmitted$.next();
    //   fixture.detectChanges();
      
    //   // tick(5000);
    //   expect(onSubmitSpy).not.toHaveBeenCalled();
    // }));

    // it('should be called if form is valid', () => {
    //   const onSubmitSpy = spyOn(component, 'onSubmit');
    //   // component.saveViewForm = <any>{
    //   //   status: 'VALID',
    //   //   dirty: true,
    //   //   value: {name: 'test'}
    //   // };

    //   const viewNameElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name');
    //   viewNameElement.value = 'test';
    //   viewNameElement.dispatchEvent(new Event('input'));

    //   fixture.detectChanges();

    //   // component.saveViewForm = <any>{
    //   //   status: 'VALID',
    //   //   dirty: true,
    //   //   // value: {name: 'test'}
    //   // };

    //   // const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
    //   // buttonElement.nativeElement.click();

    //   component.formSubmitted$.next();
    //   fixture.detectChanges();
      
    //   fixture.whenStable().then(() => {
    //     // expect(onSubmitSpy).toHaveBeenCalled();
    //     tick(5000);
    //     const viewName = component.saveViewForm.get('name');
    //     expect(viewName.status).toEqual('PENDING')
    //   });
    // });

      //   it('SPY', () => {
  //     let statusVal;
  //     let someError;

  //     const formSubmitObservable = component.formSubmitted$.subscribe(
  //       (value) => {
  //         statusVal = value;
  //       },
  //       (err) => {
  //         someError = err;
  //       }
  //     )
  //     expect(someError).toBeDefined;
  // });

    it('should get the current viewport from canvasManager and populate the submitted model', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      spyOn(viewsFacade, 'createPinnedView');
      component.drawingId = 'drawing-id';
      component.estimateJobId = 'estimate-job-id';
      spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<null>>of(null));
      component.onSubmit();

      expect(viewsFacade.createPinnedView).toHaveBeenCalledWith(
        jasmine.objectContaining({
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
    afterAll(() => {TestBed.resetTestingModule()});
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
      fixture = TestBed.createComponent(ViewsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should return all pinned views if no filter is applied', () => {
      component.filterViews('');

      const expected = [allViewsMockData[0], allViewsMockData[1], allViewsMockData[2]];

      const result = component.filteredViews;
      expect(result.length).toEqual(3);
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
    // it('should be called when form is submitted', () => {
    //   const viewNameUniqueSpy = spyOn(component, 'isViewNameUnique');
    //   const viewNameElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name');
    //   viewNameElement.value = 'test';
    //   viewNameElement.dispatchEvent(new Event('input'));

    //   fixture.detectChanges();

    //   const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
    //   buttonElement.nativeElement.click();
    //   fixture.detectChanges();

    //   fixture.whenStable().then(() => {
    //     const viewName = component.saveViewForm.get('name');
    //     expect(viewName.value).not.toBeNull()
    //     expect(viewNameUniqueSpy).not.toBeObservable();
    //     expect(viewNameUniqueSpy).toBeTruthy();
    //     expect(viewNameUniqueSpy).not.toHaveBeenCalled();
    //     const uniqueError = fixture.nativeElement.querySelector("[data-test='name-unique-error']");
    //     expect(uniqueError).toBeTruthy();
    //   });
    // });

    // it('to return null when empty', () => {
    //   // const viewNameUniqueSpy = spyOn(component, 'isViewNameUnique');
    //   const returnValue = component.isViewNameUnique;
    //   const viewNameElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name');
    //   viewNameElement.value = null;
    //   viewNameElement.dispatchEvent(new Event('input'));

    //   const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
    //   buttonElement.nativeElement.click();
    //   fixture.detectChanges();

    //   const viewsService = TestBed.inject(ViewsService);
    //   spyOn(viewsService, 'getViewNameExists').and.returnValue();
    //   fixture.detectChanges();

    //   fixture.whenStable().then(() => {
    //     const viewName = component.saveViewForm.get('name');
    //     expect(viewName.value).toBeNull()
    //     // expect(viewNameUniqueSpy).toBeObservable();
    //     // expect(viewNameUniqueSpy).toBeFalsy();
    //     // expect(viewNameUniqueSpy).toBeTruthy();
    //     expect(returnValue).toBe(null);
    //   });
    // });

    // it('should return null is the form is valid', () => {
    //   component.saveViewForm = <any>{
    //     valid: true,
    //   };
    //   const returnValue = component.isViewNameUnique(null);

    //   fixture.detectChanges();

    //   fixture.whenStable().then(() => {
    //     tick(5000);
    //     // const returnValue = component.isViewNameUnique(null);
    //     expect(returnValue).toBe(null);
    //   });

      // const returnValue = component.isViewNameUnique(null);

      // expect(returnValue).toBe(null);
    // });

    // it('should return a validator error is the form is not valid', () => {
    //   component.saveViewForm = <any>{
    //     valid: false,
    //   };

    //   const returnValue = component.isViewNameUnique(null);

    //   expect(returnValue).toEqual(errors: {duplicate: true});
    // });

    // it('should return a async validator error is the form is not valid', fakeAsync(() => {
    //   spyOn(component, 'isViewNameUnique').and.returnValue(null);
    //   const error = 'Error';
    //   fixture.detectChanges();
    //   let drawingID
    //   let viewName

    //   const viewsService = TestBed.inject(ViewsService);
    //   // spyOn(viewsService, 'getViewNameExists').and.returnValue(<Observable<Boolean>>of(true));


    //   // fixture.whenStable().then(() => {
    //   //   const viewName = component.saveViewForm.get('name');
    //   //   expect(viewName.errors).toEqual({required: true})
        
    //   // });
    // }));

    it('should call viewsService api call getViewNameExists', () => {
      const viewsService = TestBed.inject(ViewsService);
      const viewNameElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#view-name');
      viewNameElement.value = 'test';

      viewNameElement.dispatchEvent(new Event('input'));
      // component.saveViewForm.markAsDirty();
      
      const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
      buttonElement.nativeElement.click();

      fixture.detectChanges();

      fixture.whenStable().then(() => {
        tick(5000);
        expect(viewsService.getViewNameExists).toHaveBeenCalled();
      });
    });

    afterAll(() => {TestBed.resetTestingModule()});
  });

  describe('deletePinnedView', () => {
    it('should delete the pinned view', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      spyOn(viewsFacade, 'deletePinnedView');
      component.drawingId = 'drawing-id';

      const view = { id: 'dummy-id', drawingId: 'drawing-id' } as any;
      component.deletePinnedView(view);

      expect(viewsFacade.deletePinnedView).toHaveBeenCalledWith(view);
    });
  });

  describe('selectPinnedView', () => {
    it('should call setDrawingView on canvasManager', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const setSpy = spyOn(canvasManager, 'setDrawingView');

      component.selectPinnedView(allViewsMockData[0]);

      expect(setSpy).toHaveBeenCalledWith(allViewsMockData[0].drawingId, allViewsMockData[0].viewport);
    });
  });

  describe('cancelCurrentTakeoff', () => {
    it('should cancel the current takeoff if the pinned view takes me to another drawing', () => {
      component.drawingId = 'dummy-id';
      spyOn(component.cancelCurrentTakeoff, 'emit');

      component.selectPinnedView(allViewsMockData[0]);

      expect(component.cancelCurrentTakeoff.emit).toHaveBeenCalled();
    });
  });

  describe('resetForm()', () => {
    it('should call saveViewForm.reset()', () => {
      const resetSpy = spyOn(component.saveViewForm, 'reset');

      component.resetForm();

      expect(resetSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      const subSpy = spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();
      
      expect(subSpy).toHaveBeenCalled();
    });
  });

});
