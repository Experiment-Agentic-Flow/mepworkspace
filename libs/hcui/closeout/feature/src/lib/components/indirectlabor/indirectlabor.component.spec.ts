import { waitForAsync, TestBed } from '@angular/core/testing';
import { IndirectlaborComponent } from './indirectlabor.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { of, ReplaySubject } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { GridRowManagerService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { By } from '@angular/platform-browser';

describe('IndirectlaborComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const closeoutFacadeStub = <any>{
        LaborLandingShow(x: boolean) {},
        DirectLaborTotalsShow(x: boolean) {},
      };

      const featureToggleData: any = {
        TruEst_UKLicense: false,
        TruEst_SwissLicense: false,
      };

      const stateServiceStub = {
        featureFlagData$: of(featureToggleData),
      };

      const gridServiceStub = {
        rowAdded$: of(),
        rowUpdated$: of(),
        rowDeleted$: of(),
        initialize: () => {},
        setDataSource: () => {},
        deleteRow: null,
        addRow: null,
      };

      TestBed.overrideProvider(GridRowManagerService, { useFactory: () => gridServiceStub }); // Required when overiding providers at component level.
      TestBed.configureTestingModule({
        declarations: [IndirectlaborComponent],
        imports: [DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
        providers: [
          IndirectlaborComponent,
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
          { provide: CloseoutStateService, useFactory: () => stateServiceStub },
          { provide: GridRowManagerService, useFactory: () => gridServiceStub },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should provide the grid service with the instance of the grid after the view has initalised', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: '1' }] };

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy<InferableFunction>).calls.first().args[0]).toEqual(
      subject.dataGrid
    );
  });

  it('should configure the grid service to add new rows to the top of the grid.', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: '1' }] };

    //Act
    fixture.detectChanges();

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy<InferableFunction>).calls.first().args[1]).toEqual(
      jasmine.objectContaining({ newRowPosition: 'top' })
    );
  });

  it('should provide the grid service with the default data that is to be populated for a new row.', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: '1' }] };

    //Act
    fixture.detectChanges();

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy<InferableFunction>).calls.first().args[1]).toEqual(
      jasmine.objectContaining({
        newRowData: {
          description: null,
          hours: 0,
          cost: 0,
          burden: 0,
          fringe: 0,
          hourlyCost: 0,
          total: 0,
          delete: false,
        },
      })
    );
  });

  it('should provide the grid service with the data to populate the grid', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: '1' }] };

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy<InferableFunction>).calls.first().args[2]).toEqual([{ id: '1' }]);
  });

  it('should emit a new payload that contains all items including the deleted items flagged as such when an item has been deleted', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.rowDeleted$ = new ReplaySubject(1);
    gridServiceStub.deleteRow = (id) => gridServiceStub.rowDeleted$.next({ id: id });

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: '1' }, { id: '2' }] };

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.deleteIndirectLabor({ row: { key: { id: '2' } } });

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ indirectLaborCrewItemList: [{ id: '1' }, { id: '2', delete: true }] });
  });

  it('should emit a new payload that contains all items including the modified item when an item has been updated', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.rowUpdated$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{
      indirectLaborCrewItemList: [
        { id: '1', description: 'item a' },
        { id: '2', description: 'item b' },
      ],
    }; // Current payload with existing items

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowUpdated$.next({ id: '1', description: 'item a edit' }); // Existing item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({
      indirectLaborCrewItemList: [
        { id: '1', description: 'item a edit' },
        { id: '2', description: 'item b' },
      ],
    });
  });

  it('should emit a new payload that contains all items including a newly added item which has been edited and then emitted', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.rowAdded$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [] }; // // Current payload with no items

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowAdded$.next({ id: '1', description: 'item a' }); // New item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ indirectLaborCrewItemList: [{ id: '1', description: 'item a' }] });
  });

  it('should update existing item totals when new data is received so that server side calculations are reflected', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    const localItemForTest = { id: '1', description: 'item a', total: 0 }; // local value
    gridServiceStub.applyHotUpdate = jasmine.createSpy('applyHotUpdate').and.callFake((id, updateFunc) => {
      updateFunc(localItemForTest); // call the actual update to check if applies the totals correctly to our item.
    });

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: '1', total: 10 }] };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1', total: 10 }] }; // server value

    // Assert
    expect((gridServiceStub.applyHotUpdate as jasmine.Spy<InferableFunction>).calls.first().args[0]).toEqual('1');
    expect(localItemForTest.total).toEqual(10);
  });

  it('should update existing item hourly cost totals when new data is received so that server side calculations are reflected', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    const localItemForTest = { id: '1', hourlyCost: 0 }; // local value
    gridServiceStub.applyHotUpdate = jasmine.createSpy('applyHotUpdate').and.callFake((id, updateFunc) => {
      updateFunc(localItemForTest); // call the actual update to check if applies the totals correctly to our item.
    });

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: '1', hourlyCost: 10 }] };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1', hourlyCost: 10 }] }; // server value

    // Assert
    expect((gridServiceStub.applyHotUpdate as jasmine.Spy<InferableFunction>).calls.first().args[0]).toEqual('1');
    expect(localItemForTest.hourlyCost).toEqual(10);
  });

  it('should NOT update item totals when setting the payload for the first time', () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.applyHotUpdate = jasmine.createSpy('applyHotUpdate');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;

    // Act
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1', adjustedTotal: 10, initialTotal: 20 }] };

    // Assert
    expect(gridServiceStub.applyHotUpdate).not.toHaveBeenCalled();
  });

  it('should validate that a description has been specified', () => {
    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;

    expect(subject.validateNotEmpty({ value: null })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: undefined })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: '' })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: ' ' })).toBeFalsy();

    expect(subject.validateNotEmpty({ value: 'item' })).toBeTruthy();
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;

    const fakeEvent = {
      event: {
        keyCode: 14, // Random number not 46 (46 is delete)
        preventDefault: function () {},
      },
    };
    spyOn(fakeEvent.event, 'preventDefault');
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });

  describe('licensing', () => {
    it('should hide "Burden" column for UK license', () => {
      const closeoutStateService = TestBed.inject(CloseoutStateService);
      closeoutStateService.featureFlagData$ = of(<any>{ TruEst_UKLicense: true, TruEst_SwissLicense: false });

      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const dataGridStub = { instance: { columnOption: jasmine.createSpy('columnOption') } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = <any>{ indirectLaborCrewItemList: [] };

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith('burden', 'visible', false);
    });

    it('should hide "Fringe" column for UK license', () => {
      const closeoutStateService = TestBed.inject(CloseoutStateService);
      closeoutStateService.featureFlagData$ = of(<any>{ TruEst_UKLicense: true, TruEst_SwissLicense: false });

      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const dataGridStub = { instance: { columnOption: jasmine.createSpy('columnOption') } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = <any>{ indirectLaborCrewItemList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith('fringe', 'visible', false);
    });

    it('should hide "Hourly Cost" column for UK license', () => {
      const closeoutStateService = TestBed.inject(CloseoutStateService);
      closeoutStateService.featureFlagData$ = of(<any>{ TruEst_UKLicense: true, TruEst_SwissLicense: false });

      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const dataGridStub = { instance: { columnOption: jasmine.createSpy('columnOption') } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = <any>{ indirectLaborCrewItemList: [] };

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith('hourlyCost', 'visible', false);
    });

    it('should display "Burden", "Fringe" and "Hourly Cost" columns for US license ', () => {
      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const dataGridStub = { instance: { columnOption: jasmine.createSpy('columnOption') } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = <any>{ indirectLaborCrewItemList: [] };

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });

    it('should hide "Fringe" column for CH license', () => {
      const closeoutStateService = TestBed.inject(CloseoutStateService);
      closeoutStateService.featureFlagData$ = of(<any>{ TruEst_UKLicense: false, TruEst_SwissLicense: true });

      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;

      const dataGridStub = { instance: { columnOption: jasmine.createSpy('columnOption') } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = <any>{ indirectLaborCrewItemList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(1);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith('fringe', 'visible', false);
    });
  });

  it('should add a new row when AddIndirectLabor button is pressed', () => {
    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    const gridServiceStub = TestBed.inject(GridRowManagerService);

    const addRowSpy = spyOn(gridServiceStub, 'addRow').and.callThrough();
    const addLaborSpy = spyOn(subject, 'addLabor').and.callThrough();

    subject.payloadModel = <any>{ indirectLaborCrewItemList: [] };
    fixture.detectChanges();

    const addIndirectLaborButton = fixture.debugElement.query(By.css('#btnAddLabor')).nativeElement;
    expect(addIndirectLaborButton).toBeDefined();

    addIndirectLaborButton.click();

    expect(addLaborSpy).toHaveBeenCalled();
    expect(addRowSpy).toHaveBeenCalled();
  });
});
