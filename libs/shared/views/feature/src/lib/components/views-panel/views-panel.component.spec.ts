import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { ViewsPanelComponent } from './views-panel.component';
import { MockDirectives, MockService } from 'ng-mocks';
import { ViewsFacade } from '@hcworkspace/shared/views/data-access';
import { ViewsService } from '@hcworkspace/shared/views/data-access';
import { FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, View } from '@ngneat/transloco';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { By } from '@angular/platform-browser';

describe('ViewsPanelComponent', () => {
  let component: ViewsPanelComponent;
  let fixture: ComponentFixture<ViewsPanelComponent>;
  let canvasManager: CanvasManager;
  let testViews: View[];
  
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

    const viewsServiceStub = {
      getViewNameExists: (drawingId: string, viewName: string) => {}
    };

    // const formGroup: FormGroup = new FormGroup({
    //   name: new FormControl(null, {
    //     validators: Validators.required,
    //     asyncValidators: component.isViewNameUnique,
    //     updateOn: 'submit'
    //   })
    // });
    // const formGroup: FormGroup = new FormGroup({});
    const formControl: FormControl = new FormControl();

    await TestBed.configureTestingModule({
      declarations: [ViewsPanelComponent, MockDirectives(SpinnerDirective)],
      providers: [
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ViewsFacade, useValue: viewsFacadeStub },
        { provide: ViewsService, useValue: viewsServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
      imports: [ReactiveFormsModule, TranslocoTestingModule],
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

  describe('form', () => {
    // beforeEach(() => {
    //   let viewGroupParameters = {
    //     // controls: {name: FormControl},
    //     errors: {},
    //     status: "",
    //   };
  
    //   const formGroup: FormGroup = component.saveViewForm as FormGroup;
    //   formGroup.setControl('name', new FormControl(viewGroupParameters));
    // });
    
    it('should be valid when there are no errors', () => {
    const viewGroupParameters = {
      // controls: {name: FormControl},
      errors: {},
      status: "",
    };

    const formGroup: FormGroup = component.saveViewForm as FormGroup;
    formGroup.setControl('name', new FormControl(viewGroupParameters));

      expect(component.saveViewForm.status).toEqual('VALID');
    });

    it('should be invalid when view name is required', () => {
      const viewGroupParameters = {
        // controls: {name: FormControl},
        errors: {required: true},
        status: ""
      };
  
      const formGroup: FormGroup = component.saveViewForm as FormGroup;
      formGroup.setControl('name', new FormControl(viewGroupParameters));

      fixture.detectChanges();

      expect(component.saveViewForm.status).toEqual('INVALID');
    });

    afterAll(() => {TestBed.resetTestingModule()});
  });

  //Add test for when form is invalid

  describe('ngSubmit', () => {
    // it('should call viewsService api call getViewNameExists when form is valid', () => {
    //   const viewsService = TestBed.inject(ViewsService) as jasmine.SpyObj<ViewsService>;
    //   // const viewsService = TestBed.inject(ViewsService);
    //   spyOn(viewsService, 'getViewNameExists');
    //   // spyOn(viewsService, 'getViewsForEstimate').and.returnValue(response);

    //   // expect(viewsService.getViewNameExists).toHaveBeenCalled();
    //   const expected = cold('a', {a: true});
    //   expect(viewsService.getViewNameExists).toBeObservable(expected);
    // });

    // it('should not call viewsService api call getViewNameExists when form invalid', () => {
    //   const viewsService = TestBed.inject(ViewsService);
    //   spyOn(viewsService, 'getViewNameExists');
      
    //   // expect(viewsService.getViewNameExists).toHaveBeenCalled();
    // });

    // it('should call formSubmitted when modal submit is clicked', fakeAsync(() => {
    //   // const onSubmitSpy = spyOn(component, 'onSubmit');

    //   // component.formData.name = {
    //   //   value: "test1"
    //   // }

    //   // component.formIsInvalid = () => false;
    //   const formSubmitSpy = spyOn(component, 'formSubmitted');

    //   const buttonElement = fixture.debugElement.query(By.css('#btnSaveView'));
    //   buttonElement.nativeElement.click();

    //   flush();
    //   expect(formSubmitSpy).toEqual(true)
    // }));

    // it('should be called when "Enter" key is pressed', fakeAsync(() => {
    //   // const onSubmitSpy = spyOn(component, 'onSubmit');
    //   // component.saveViewForm.controls['name'].errors = null;
    //   const debugForm = fixture.debugElement.query(By.css('#submitViewForm'));
    //   const nativeForm = debugForm.nativeElement;

    //   nativeForm.dispatchEvent(new KeyboardEvent('submit', { key: 'Enter', code: '13' }));

    //   flush();
    //   // expect(onSubmitSpy).toHaveBeenCalled();
    // }));
  });

  //set validators.required & async to valid -> expect form to be valid

  describe('onSubmit', () => {
    it('should not be called if view name is not unique', () => {
      // const viewsService = TestBed.inject(ViewsService);
      const onSubmitSpy = spyOn(component, 'onSubmit');
      spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<ValidationErrors>>of({ duplicate: true }));
      // component.saveViewForm.markAsDirty();
      component.saveViewForm = <any>{
        status: 'INVALID',
      };
      component.formSubmitted$.next();
      
      expect(onSubmitSpy).not.toHaveBeenCalled();
    });
    /////Add subscribe?

    // it('should be called if view name is unique', () => {
    //   // const viewsService = TestBed.inject(ViewsService);
    //   // component.saveViewForm = new FormGroup({
    //   //   name: new FormControl(null, {
    //   //     validators: Validators.required,
    //   //     asyncValidators: component.isViewNameUnique,
    //   //     updateOn: 'submit', 
    //   //   }),
    //   // }, {updateOn: 'submit'});
    //   // component.saveViewForm.controls['name'].errors = null;
    //   // spyOn(component.saveViewForm.controls, '[name]')
    //   // .and.returnValue({});

    //   // component.saveViewForm.controls['name'].setValue('test');
    //   // component.saveViewForm.controls['name'].errors.setValue(null);
    //   // const onSubmitSpy = spyOn(component, 'onSubmit');

    //   // spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<ValidationErrors>>of(null));
    //   // spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<null>>of(null));
    //   // component.saveViewForm.status = 'VALID';
    //   component.saveViewForm = <any>{
    //     status: 'VALID',
    //   };

    //   const onSubmitSpy = spyOn(component, 'onSubmit');
    //   spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<null>>of({}));
    //   // component.saveViewForm.markAsDirty();
    //   component.formSubmitted$.next();

    //   fixture.detectChanges();
    //   component.formSubmitted$.next();
      
    //   expect(onSubmitSpy).toHaveBeenCalled();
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

  // describe('getViewNameExists', () => {
  //   it('should return null when name is unique', () => {
  //     const viewsService = TestBed.inject(ViewsService);
  //     spyOn(viewsService, 'getViewNameExists');
  //     // spyOn(component, 'isViewNameUnique');
  //     component.onSubmit();
  //     expect(viewsService.getViewNameExists).toHaveBeenCalled();
  //     //Expect validators to udpate
  //   });

  //   it('should return ValidationErrors when name is unique', () => {
  //     const viewsService = TestBed.inject(ViewsService);
  //     spyOn(viewsService, 'getViewNameExists');
  //     spyOn(component, 'isViewNameUnique');
  //     component.onSubmit();
  //     expect(component.isViewNameUnique).toHaveBeenCalled();
  //     //Expect validators to udpate
  //   });
  // });

  describe('isViewNameUnique', () => {
    // it('should return a async validator error is the form is not valid', () => {
    //   component.saveViewForm = <any>{
    //     valid: false,
    //   };

    //   const returnValue = component.isViewNameUnique(null);

    //   // expect(returnValue).toEqual(duplicate: true );
    // });



    // it('should call viewsService api call getViewNameExists', () => {
    //   const viewsService = TestBed.inject(ViewsService) as jasmine.SpyObj<ViewsService>;
    //   // spyOn(component, 'isViewNameUnique').and.returnValue(<Observable<ValidationErrors>>of({ duplicate: true }));
    //   spyOn(viewsService, 'getViewNameExists');
    //   // component.saveViewForm.controls['name'].value.setValue('test')
    //   component.formSubmitted$.next();

    //   expect(viewsService.getViewNameExists).toHaveBeenCalled();
    // });

    // it('should return false if view name is not unique', () => {
    //   const viewsService = TestBed.inject(ViewsService);
    //   spyOn(viewsService, 'getViewNameExists');
    //   spyOn(component, 'isViewNameUnique');
    //   component.onSubmit();
    //   expect(component.isViewNameUnique).toHaveBeenCalled();
      
    //   component.saveViewForm.setValue({ name: 'name 1' });
    //   component.allViews = allViewsMockData;
    //   // const isUnique = component.isViewNameUnique();
    //   spyOn(component, 'isViewNameUnique')
    //   component.onSubmit();

    //   expect(component.saveViewForm.get('name').hasError('duplicate')).toBe(true);
    //   // expect(isUnique).toBe(false);
    //   expect(component.isViewNameUnique).toHaveBeenCalled();
    // });

    // it('should return true if view name is unique', () => {
    //   component.saveViewForm.setValue({ name: 'name 3' });
    //   component.allViews = allViewsMockData;
    //   // const isUnique = component.isViewNameUnique();
    //   spyOn(component, 'isViewNameUnique')
    //   component.onSubmit();

    //   expect(component.saveViewForm.get('name').hasError('duplicate')).toBe(false);
    //   // expect(isUnique).toBe(true);
    //   expect(component.isViewNameUnique).toHaveBeenCalled();
    // });

    // it('should return true if there are no views', () => {
    //   component.saveViewForm.setValue({ name: 'name 3' });
    //   component.allViews = null;
    //   // const isUnique = component.isViewNameUnique();
    //   spyOn(component, 'isViewNameUnique')
    //   component.onSubmit();

    //   expect(component.saveViewForm.get('name').hasError('duplicate')).toBe(false);
    //   // expect(isUnique).toBe(true);
    //   expect(component.isViewNameUnique).toHaveBeenCalled();
    // });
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
