import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TakeoffLaborFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { TakeoffLaborGridColumnDefinition } from './configuration/takeoff-labor-grid-column-definition';
import { TakeoffLaborComponent } from './takeoff-labor.component';
import { Component, ViewChild } from '@angular/core';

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
    it('should set the column definition data', (done) => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      takeoffLaborSubject.next({ labor: 38.79, laborQuantity: 9, laborTotal: 78.45 });

      component.ngOnInit();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          keyExpr: 'id',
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

      (component.gridOptions.dataSource as DataSource).load().then(() => {
        expect((component.gridOptions.dataSource as DataSource).items()).toEqual([
          { labor: 38.79, laborQuantity: 9, laborTotal: 78.45 },
        ]);
        done();
      });
    });

    it('should reload the datasource when labor is updated', (done) => {
      const fixture = TestBed.createComponent(TakeoffLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnInit();

      const reloadSpy = spyOn(component.gridOptions.dataSource as DataSource, 'reload');

      takeoffLaborSubject.next({
        labor: 10,
        laborQuantity: 5,
        laborTotal: 20,
      });

      (component.gridOptions.dataSource as DataSource).load().then(() => {
        expect((component.gridOptions.dataSource as DataSource).items()).toEqual([
          { labor: 10, laborQuantity: 5, laborTotal: 20 },
        ]);
        done();
      });
    });

    it('should hide the laborQuantity column and change column sizes if showLaborQuantity is false', (done) => {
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

      (component.gridOptions.dataSource as DataSource).load().then(() => {
        expect((component.gridOptions.dataSource as DataSource).items()).toEqual([
          { labor: 38.79, laborQuantity: 9, laborTotal: 78.45 },
        ]);
        done();
      });
    });

    it('shouldupdate the laborColumn caption if laborColumnCaption has a value', (done) => {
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

      (component.gridOptions.dataSource as DataSource).load().then(() => {
        expect((component.gridOptions.dataSource as DataSource).items()).toEqual([
          { labor: 38.79, laborQuantity: 9, laborTotal: 78.45 },
        ]);
        done();
      });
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
