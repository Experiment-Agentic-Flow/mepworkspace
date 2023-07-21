import { TestBed, waitForAsync } from '@angular/core/testing';
import { AbstractControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TakeoffLaborFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { TakeoffLaborGridColumnDefinition } from './configuration/takeoff-labor-grid-column-definition';
import { TakeoffLaborComponent } from './takeoff-labor.component';


describe('TakeoffLaborComponent', () => {
  const columnDefinitionsStub = {
    labor: {},
    laborQuantity: {
      caption: '',
    },
    laborTotal: {},
  };

  const takeoffLaborSubject = new BehaviorSubject({
    labor: 38.79,
    laborQuantity: 9,
    laborTotal: 78.45,
  });

  beforeEach(waitForAsync(() => {
    const takeoffLaborFacade = MockService(TakeoffLaborFacade, {
      takeoffLabor$: takeoffLaborSubject.asObservable(),
    });
    const translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), FormsModule, ReactiveFormsModule],
      declarations: [TakeoffLaborComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffLaborFacade, useFactory: () => takeoffLaborFacade },
        { provide: TakeoffLaborGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffLaborComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          allowColumnReordering: false,
          allowColumnResizing: false,
          editing: jasmine.objectContaining({
            mode: 'cell',
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffLabor.labor (en.sharedTakeoffFeature.takeoffLabor.hrs)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffLabor.laborQuantity',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffLabor.totalLabor (en.sharedTakeoffFeature.takeoffLabor.hrs)',
        })
      );
      expect(component.gridOptions.dataSource).toBeDefined();
    });

    it('should set the datasource with takeoffLabor from state', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffLaborSubject.next({
        labor: 10,
        laborQuantity: 5,
        laborTotal: 20,
      });

      component.ngOnInit();

      expect(component.gridOptions.dataSource).toEqual([{ labor: 10, laborQuantity: 5, laborTotal: 20 }]);
    });

    it('should hide the laborQuantity column and change column sizes if showLaborQuantity is false', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffLaborSubject.next({ labor: 38.79, laborQuantity: 9, laborTotal: 78.45 });
      component.showLaborQuantity = false;

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffLabor.labor (en.sharedTakeoffFeature.takeoffLabor.hrs)',
          width: '50%',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffLabor.totalLabor (en.sharedTakeoffFeature.takeoffLabor.hrs)',
          width: '50%',
        })
      );
      expect(component.gridOptions.columns.length).toEqual(2);
    });

    it('should update the laborColumn caption if laborColumnCaption has a value', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffLaborSubject.next({ labor: 38.79, laborQuantity: 9, laborTotal: 78.45 });
      component.laborColumnCaption = 'new caption';

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'new caption (en.sharedTakeoffFeature.takeoffLabor.hrs)',
        })
      );
    });

    it('should add laborForm to the takeoffForm and add validator function to the laborForm if isEditable is true', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const validatorSpy = spyOn(component.takeoffForm.controls.takeoffLabor, 'addValidators');

      component.ngOnInit();

      expect(validatorSpy).toHaveBeenCalled();
    });

    it('should set the labor and laborQuantity editable if isEditable is true', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          caption: 'en.sharedTakeoffFeature.takeoffLabor.labor (en.sharedTakeoffFeature.takeoffLabor.hrs)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          caption: 'en.sharedTakeoffFeature.takeoffLabor.laborQuantity',
        })
      );
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('validate', () => {
    it('should validate input in the grid and return invalid result if the input is incorrect', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const onRowValidatingEvent = { isValid: false };
      component.onRowValidating(onRowValidatingEvent);

      const validationResult = component.validate();

      expect(validationResult).toEqual({ invalid: true });
    });

    it('should validate input in the grid and return null if the input is correct', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const onRowValidatingEvent = { isValid: true };
      component.onRowValidating(onRowValidatingEvent);

      const validationResult = component.validate();

      expect(validationResult).toBeNull();
    });
  });

  describe('onRowUpdating', () => {
    it('should call laborCleared of TakeoffLaborFacade when the labor cell has been deleted', () => {
      const takeoffLaborFacade = TestBed.inject(TakeoffLaborFacade);
      spyOn(takeoffLaborFacade, 'laborCleared');

      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'labor' } };
      const onRowUpdatingEvent = { newData: { labor: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffLaborFacade.laborCleared).toHaveBeenCalledWith();
    });

    it('should call updateLabor of TakeoffLaborFacade when the labor cell has been updated', () => {
      const takeoffLaborFacade = TestBed.inject(TakeoffLaborFacade);
      spyOn(takeoffLaborFacade, 'updateLabor');

      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'labor' } };
      const onRowUpdatingEvent = { newData: { labor: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffLaborFacade.updateLabor).toHaveBeenCalledWith(5);
    });

    it('should call laborUnitCleared of TakeoffLaborFacade when the laborQuantity cell has been deleted', () => {
      const takeoffLaborFacade = TestBed.inject(TakeoffLaborFacade);
      spyOn(takeoffLaborFacade, 'laborUnitCleared');

      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'laborQuantity' } };
      const onRowUpdatingEvent = { newData: { laborQuantity: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffLaborFacade.laborUnitCleared).toHaveBeenCalledWith();
    });

    it('should call updateLaborUnit of TakeoffLaborFacade when the laborQuantity cell has been updated', () => {
      const takeoffLaborFacade = TestBed.inject(TakeoffLaborFacade);
      spyOn(takeoffLaborFacade, 'updateLaborUnit');

      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'laborQuantity' } };
      const onRowUpdatingEvent = { newData: { laborQuantity: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffLaborFacade.updateLaborUnit).toHaveBeenCalledWith(5);
    });
  });

  describe('onRowValidating', () => {
    it('should call updateValueAndValidity for the nested laborForm of the takeoffForm', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const updateValueAndValiditySpy = spyOn(component.takeoffForm.controls.takeoffLabor, 'updateValueAndValidity');

      const onRowValidatingEvent = { isValid: false };
      component.onRowValidating(onRowValidatingEvent);

      expect(updateValueAndValiditySpy).toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    it('should call updateValueAndValidity for the labor form of the takeoffForm', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const updateValueAndValiditySpy = spyOn(component.takeoffForm.controls.takeoffLabor, 'updateValueAndValidity');

      const onKeyDownEvent = { event: { key: 'Escape' } };
      component.onKeyDown(onKeyDownEvent);

      expect(updateValueAndValiditySpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      spyOn(component.unsubscribe$,'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});
