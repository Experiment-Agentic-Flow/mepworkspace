import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TakeoffLaborFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { TakeoffLaborGridColumnDefinition } from './configuration/takeoff-labor-grid-column-definition';
import { TakeoffLaborComponent } from './takeoff-labor.component';

describe('TakeoffLaborComponent', () => {
  const takeoffLaborSubject = new BehaviorSubject({
    labor: 38.79,
    laborQuantity: 9,
    laborTotal: 78.45,
    laborValues: {},
  });

  beforeEach(async () => {
    const takeoffLaborFacade = MockService(TakeoffLaborFacade, {
      takeoffLabor$: takeoffLaborSubject.asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [TakeoffLaborComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TakeoffLaborFacade, useFactory: () => takeoffLaborFacade },
        TakeoffLaborGridColumnDefinition,
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(TakeoffLaborComponent, {
        set: {
          providers: [
            {
              provide: TakeoffLaborFacade,
              useFactory: () => takeoffLaborFacade,
            },
          ],
        },
      })
      .compileComponents();
  });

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
        expect.objectContaining({
          allowColumnReordering: false,
          allowColumnResizing: false,
          editing: expect.objectContaining({
            mode: 'cell',
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffLabor.labor (coreTakeoffFeature.takeoffLabor.hrs)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffLabor.laborQuantity',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffLabor.totalLabor (coreTakeoffFeature.takeoffLabor.hrs)',
        })
      );
      expect(component.gridOptions.dataSource).toBeDefined();
    });

    it('should set the datasource with takeoffLabor from state and resfresh the grid', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jest.fn(),
          },
        },
      };

      takeoffLaborSubject.next({
        labor: 10,
        laborQuantity: 5,
        laborTotal: 20,
        laborValues: {},
      });

      component.ngOnInit();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.gridOptions.dataSource).toEqual([{ labor: 10, laborQuantity: 5, laborTotal: 20 }]);
    });

    it('should hide the laborQuantity column and change column sizes if showLaborQuantity is false', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffLaborSubject.next({ labor: 38.79, laborQuantity: 9, laborTotal: 78.45, laborValues: {} });
      component.showLaborQuantity = false;

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffLabor.labor (coreTakeoffFeature.takeoffLabor.hrs)',
          width: '50%',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffLabor.totalLabor (coreTakeoffFeature.takeoffLabor.hrs)',
          width: '50%',
        })
      );
      expect(component.gridOptions.columns.length).toEqual(2);
    });

    it('should update the laborColumn caption if laborColumnCaption has a value', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffLaborSubject.next({ labor: 38.79, laborQuantity: 9, laborTotal: 78.45, laborValues: {} });
      component.laborColumnCaption = 'new caption';

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'new caption (coreTakeoffFeature.takeoffLabor.hrs)',
        })
      );
    });

    it('should add laborForm to the takeoffForm and add validator function to the laborForm if isEditable is true', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const validatorSpy = jest.spyOn(component.takeoffForm.controls.takeoffLabor, 'addValidators');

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
        expect.objectContaining({
          allowEditing: true,
          caption: 'coreTakeoffFeature.takeoffLabor.labor (coreTakeoffFeature.takeoffLabor.hrs)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: true,
          caption: 'coreTakeoffFeature.takeoffLabor.laborQuantity',
        })
      );
    });

    it('onEditorPreparing event handler should be set', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.onEditorPreparing).toBeDefined();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.unsubscribe$, 'next');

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
    it('should call laborHoursCleared of TakeoffLaborFacade when the labor cell has been deleted', () => {
      const takeoffLaborFacade = TestBed.inject(TakeoffLaborFacade);
      jest.spyOn(takeoffLaborFacade, 'laborHoursCleared');

      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'labor' } };
      const onRowUpdatingEvent = { newData: { labor: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffLaborFacade.laborHoursCleared).toHaveBeenCalledWith();
    });

    it('should call laborHoursUpdated of TakeoffLaborFacade when the labor cell has been updated', () => {
      const takeoffLaborFacade = TestBed.inject(TakeoffLaborFacade);
      jest.spyOn(takeoffLaborFacade, 'laborHoursUpdated');

      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'labor' } };
      const onRowUpdatingEvent = { newData: { labor: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffLaborFacade.laborHoursUpdated).toHaveBeenCalledWith(5);
    });

    it('should call laborQuantityCleared of TakeoffLaborFacade when the laborQuantity cell has been deleted', () => {
      const takeoffLaborFacade = TestBed.inject(TakeoffLaborFacade);
      jest.spyOn(takeoffLaborFacade, 'laborQuantityCleared');

      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'laborQuantity' } };
      const onRowUpdatingEvent = { newData: { laborQuantity: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffLaborFacade.laborQuantityCleared).toHaveBeenCalledWith();
    });

    it('should call laborQuantityUpdated of TakeoffLaborFacade when the laborQuantity cell has been updated', () => {
      const takeoffLaborFacade = TestBed.inject(TakeoffLaborFacade);
      jest.spyOn(takeoffLaborFacade, 'laborQuantityUpdated');

      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'laborQuantity' } };
      const onRowUpdatingEvent = { newData: { laborQuantity: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffLaborFacade.laborQuantityUpdated).toHaveBeenCalledWith(5);
    });
  });

  describe('onRowValidating', () => {
    it('should call updateValueAndValidity for the nested laborForm of the takeoffForm', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const updateValueAndValiditySpy = jest.spyOn(
        component.takeoffForm.controls.takeoffLabor,
        'updateValueAndValidity'
      );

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
      const updateValueAndValiditySpy = jest.spyOn(
        component.takeoffForm.controls.takeoffLabor,
        'updateValueAndValidity'
      );

      const onKeyDownEvent = { event: { key: 'Escape' } };
      component.onKeyDown(onKeyDownEvent);

      expect(updateValueAndValiditySpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('onEditorPreparing', () => {
    it('should set the onFocusOut event handler when the editor parentType is a dataRow', () => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = {
        parentType: 'dataRow',
        editorOptions: { onFocusOut: undefined },
      };

      component.onEditorPreparing(event);
      expect(event.editorOptions.onFocusOut).toBeDefined();
    });

    [true, false].forEach((testValue) => {
      it(`should${testValue ? ' ' : ' not '}call saveEditData when component hasEditData`, () => {
        const fixture = TestBed.createComponent(TakeoffLaborComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const event = {
          parentType: 'dataRow',
          editorOptions: { onFocusOut: jest.fn() },
          component: {
            hasEditData: () => {
              return testValue;
            },
            saveEditData: jest.fn(),
          },
        };

        component.onEditorPreparing(event);
        event.editorOptions.onFocusOut({});
        testValue
          ? expect(event.component.saveEditData).toHaveBeenCalled()
          : expect(event.component.saveEditData).not.toHaveBeenCalled();
      });
    });
  });
});
