import { TestBed } from '@angular/core/testing';
import { IndirectlaborComponent } from './indirectlabor.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { NEVER, of, ReplaySubject } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { GridRowManagerService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { By } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('IndirectlaborComponent', () => {
  let closeoutFacade: CloseoutFacade;
  let stateService: CloseoutStateService;
  let gridServiceStub: GridRowManagerService<any>;

  beforeEach(() => {
    closeoutFacade = MockService(CloseoutFacade);

    const featureToggleData = {
      TruEst_UKLicense: false,
    } as FeatureToggleData;

    stateService = MockService(CloseoutStateService, {
      featureFlagData$: of(featureToggleData),
    });

    gridServiceStub = MockService(GridRowManagerService);
    spyOnAllFunctions(gridServiceStub);
    gridServiceStub.rowAdded$ = NEVER;
    gridServiceStub.rowUpdated$ = NEVER;
    gridServiceStub.rowDeleted$ = NEVER;
    gridServiceStub.addRow = null;
    gridServiceStub.deleteRow = null;

    TestBed.overrideProvider(GridRowManagerService, { useValue: () => gridServiceStub }); // Required when overiding providers at component level.
    TestBed.configureTestingModule({
      declarations: [IndirectlaborComponent],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        IndirectlaborComponent,
        { provide: CloseoutFacade, useValue: () => closeoutFacade },
        { provide: CloseoutStateService, useValue: () => stateService },
        { provide: GridRowManagerService, useValue: () => gridServiceStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should provide the grid service with the instance of the grid after the view has initalised', () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jest.fn().mockName('initialize');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1' }] };

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect(gridServiceStub.initialize).toHaveBeenCalledWith(subject.dataGrid);
  });

  it('should configure the grid service to add new rows to the top of the grid.',() => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jest.fn().mockName('initialize');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1' }] };

    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.initialize).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ newRowPosition: 'top' })
    );
  });

  it('should provide the grid service with the default data that is to be populated for a new row.',() => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jest.fn().mockName('initialize');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1' }] };

    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.initialize).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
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

  it('should provide the grid service with the data to populate the grid', () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jest.fn().mockName('initialize');

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1' }] };

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect(gridServiceStub.initialize).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      [{ id: '1' }]
    );
  });

  it('should emit a new payload that contains all items including the deleted items flagged as such when an item has been deleted', async() => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.rowDeleted$ = new ReplaySubject(1);
    gridServiceStub.deleteRow = jest.fn((id) => gridServiceStub.rowDeleted$.next({ id: id }));

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1' }, { id: '2' }] };

    const emitSpy = jest.fn();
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

    const emitSpy = jest.fn();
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

    const emitSpy = jest.fn();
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
    gridServiceStub.applyHotUpdate = jest.fn().mockImplementation((id, updateFunc) => {
      updateFunc(localItemForTest);
    });

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1', total: 10 }] };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1', total: 10 }] }; // server value

    // Assert
    expect(gridServiceStub.applyHotUpdate).toHaveBeenCalledWith('1', expect.any(Function));
    expect(localItemForTest.total).toEqual(10);
  });

  it('should update existing item hourly cost totals when new data is received so that server side calculations are reflected', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    const localItemForTest = { id: '1', hourlyCost: 0 }; // local value
    gridServiceStub.applyHotUpdate = jest.fn().mockImplementation((id, updateFunc) => {
      updateFunc(localItemForTest);
    });

    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: '1', hourlyCost: 10 }] };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.payloadModel = { indirectLaborCrewItemList: [{ id: '1', hourlyCost: 10 }] }; // server value

    // Assert
    expect((gridServiceStub.applyHotUpdate as jest.Mock).mock.calls[0][0]).toBe('1');
    expect(localItemForTest.hourlyCost).toEqual(10);
  });

  it('should NOT update item totals when setting the payload for the first time', () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.applyHotUpdate = jest.fn().mockImplementation((id, updateFunc) => {
      updateFunc();
    });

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
        preventDefault: jest.fn(),
      },
    };

    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });

  describe('licensing', () => {
    it('should hide "Burden" column for UK license', () => {
      const closeoutStateService = TestBed.inject(CloseoutStateService);
      closeoutStateService.featureFlagData$ = of(<any>{ TruEst_UKLicense: true });

      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const dataGridStub = { instance: { columnOption: jest.fn() } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = { indirectLaborCrewItemList: [] };

      // Act
      fixture.detectChanges();

      // Assert
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith('burden', 'visible', false);
    });

    it('should hide "Fringe" column for UK license', () => {
      const closeoutStateService = TestBed.inject(CloseoutStateService);
      closeoutStateService.featureFlagData$ = of(<any>{ TruEst_UKLicense: true });

      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const dataGridStub = { instance: { columnOption: jest.fn() } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = { indirectLaborCrewItemList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith('fringe', 'visible', false);
    });

    it('should hide "Hourly Cost" column for UK license', () => {
      const closeoutStateService = TestBed.inject(CloseoutStateService);
      closeoutStateService.featureFlagData$ = of(<any>{ TruEst_UKLicense: true });

      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const dataGridStub = { instance: { columnOption: jest.fn() } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = { indirectLaborCrewItemList: [] };

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(subject.dataGrid.instance.columnOption as any).toHaveBeenCalledWith('hourlyCost', 'visible', false);
    });

    it('should display "Burden", "Fringe" and "Hourly Cost" columns for US license ', () => {
      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const dataGridStub = { instance: { columnOption: jest.fn() } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });
      subject.payloadModel = { indirectLaborCrewItemList: [] };

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  it('should add a new row when AddIndirectLabor button is pressed', () => {
    const fixture = TestBed.createComponent(IndirectlaborComponent);
    const subject = fixture.componentInstance;
    const gridServiceStub = TestBed.inject(GridRowManagerService);

    const addRowSpy = jest.spyOn(gridServiceStub, 'addRow').mockImplementation();
    const addLaborSpy = jest.spyOn(subject, 'addLabor').mockImplementation();

    subject.payloadModel = { indirectLaborCrewItemList: [] };
    fixture.detectChanges();

    const addIndirectLaborButton = fixture.debugElement.query(By.css('#btnAddLabor')).nativeElement;
    expect(addIndirectLaborButton).toBeDefined();

    addIndirectLaborButton.click();

    expect(addLaborSpy).toHaveBeenCalled();
    expect(addRowSpy).toHaveBeenCalled();
  });
});
