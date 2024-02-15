import { waitForAsync, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { EquipmenttabComponent } from './equipmenttab.component';
import { of, ReplaySubject, BehaviorSubject } from 'rxjs';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { RateType } from '@hcworkspace/hcui/closeout/data-access';
import { GridRowManagerService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

describe('EquipmenttabComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const closeoutFacade = <any>{
        equipment$: of(),
      };

      const featureToggleData: any = {
        TruEst_UKLicense: true,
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

      TestBed.overrideProvider(GridRowManagerService, { useFactory: () => gridServiceStub });
      TestBed.configureTestingModule({
        declarations: [EquipmenttabComponent],
        imports: [DevextremeTestDoublesModule, 
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule
        ],
        providers: [
            { provide: CloseoutFacade, useFactory: () => closeoutFacade },
          { provide: CloseoutStateService, useFactory: () => stateServiceStub },
          { provide: GridRowManagerService, useFactory: () => gridServiceStub },
          provideTranslocoLocale(),
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should provide the grid service with the instance of the grid after the view has initalised', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [] };

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy).calls.first().args[0]).toEqual(subject.dataGrid);
  });

  it('should configure the grid service to add new rows to the top of the grid.', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [] };

    //Act
    fixture.detectChanges();

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy).calls.first().args[1]).toEqual(jasmine.objectContaining({ newRowPosition: 'top' }));
  });

  it('should provide the grid service with the default data that is to be populated for a new row.', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [] };

    //Act
    fixture.detectChanges();

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy).calls.first().args[1]).toEqual(jasmine.objectContaining({
        newRowData: {
          equipment: null,
          quantity: 0,
          rentalLength: 0,
          rateType: RateType.Hourly,
          rentalRate: 0,
          initialTotal: 0,
          tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
          overhead: 0,
          markup: 0,
          adjustedTotal: 0,
          delete: false,
        },
      })
    );
  });

  it('should provide the grid service with the data to populate the grid', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [{ id: '1' }] };

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy).calls.first().args[2]).toEqual([{ id: '1' }]);
  });

  it('should emit a new payload that contains all items including the deleted items flagged as such when an item has been deleted', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.rowDeleted$ = new ReplaySubject(1);
    gridServiceStub.deleteRow = (id) => gridServiceStub.rowDeleted$.next({ id: id });

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [{ id: '1' }, { id: '2' }] };

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.deleteEquipmentItem({ row: { key: { id: '2' } } });

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ equipmentList: [{ id: '1' }, { id: '2', delete: true }] });
  });

  it('should emit a new payload that contains all items including the modified item when an item has been updated', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.rowUpdated$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{
      equipmentList: [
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
      equipmentList: [
        { id: '1', description: 'item a edit' },
        { id: '2', description: 'item b' },
      ],
    });
  });

  it('should emit a new payload that contains all items including a newly added item which has been edited and then emitted', async () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.rowAdded$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [] }; // // Current payload with no equipment items

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowAdded$.next({ id: '1', description: 'item a' }); // New item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ equipmentList: [{ id: '1', description: 'item a' }] });
  });

  it('should update existing item totals when new data is received so that server side calculations are reflected', () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    const localItemForTest = { id: '1', description: 'item a', adjustedTotal: 0, initialTotal: 0 };
    gridServiceStub.applyHotUpdate = jasmine.createSpy('applyHotUpdate').and.callFake((id, updateFunc) => {
      updateFunc(localItemForTest); // call the actual update to check if applies the totals correctly to our item.
    });

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [] };
    fixture.detectChanges();

    // Act
    subject.payloadModel = <any>{ equipmentList: [{ id: '1', adjustedTotal: 10, initialTotal: 20 }] };

    // Assert
    expect((gridServiceStub.applyHotUpdate as jasmine.Spy).calls.first().args[0]).toEqual('1');
    expect(localItemForTest.adjustedTotal).toEqual(10);
    expect(localItemForTest.initialTotal).toEqual(20);
  });

  it('should NOT update item totals when setting the payload for the first time', () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.applyHotUpdate = jasmine.createSpy('applyHotUpdate');

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [{ id: '1', adjustedTotal: 10, initialTotal: 20 }] };
    fixture.detectChanges();

    expect(gridServiceStub.applyHotUpdate).not.toHaveBeenCalled();
  });

  it('should validate that a description has been specified', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;

    expect(subject.validateNotEmpty({ value: null })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: undefined })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: '' })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: ' ' })).toBeFalsy();

    expect(subject.validateNotEmpty({ value: 'item' })).toBeTruthy();
  });

  describe('Licensing', () => {
    it('should hide `tax` column for UK license', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{ equipmentList: [] };

      const dataGridStub = { instance: { columnOption: jasmine.createSpy('columnOption') } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption as any).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide `overhead` column for UK license', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{ equipmentList: [] };

      const dataGridStub = { instance: { columnOption: jasmine.createSpy('columnOption') } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption as any).toHaveBeenCalledWith("overhead", "visible", false);
    });

    it('should NOT hide `overhead` and `tax` columns for US license', () => {
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      closeoutStateService.featureFlagData$ = of(<any>{ TruEst_UKLicense: false });

      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{ equipmentList: [] };
      const dataGridStub = { instance: { columnOption: jasmine.createSpy('columnOption') } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  it('should preventDefault only on delete keypress when caught with onKeyPress', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [] };
    fixture.detectChanges();

    const fakeEvent = {
      event: {
        keyCode: 88,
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

  it('should call gridService.addRow on addEquipment call', () => {
    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    const eqSpy = spyOn(gridServiceStub, 'addRow');
    subject.addEquipment();
    expect(eqSpy).toHaveBeenCalled();
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = spyOn(subject, '_getBrowserCultureLang').and.returnValue('');
      const result = subject.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.en);
    });

    it('should use the object for French if French', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = spyOn(subject, '_getBrowserCultureLang').and.returnValue('fr-FR');
      const result = subject.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.fr);
    });

    it('should use the object for German if Swiss German', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = spyOn(subject, '_getBrowserCultureLang').and.returnValue('de-CH');
      const result = subject.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.de);
    });

    it('should set currentColumnWidths.tax to 9001 if language is English', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = spyOn(subject, '_getBrowserCultureLang').and.returnValue('en');
      subject.rentalEquipmentColumnWidths.en.tax = 9001;
      const result = subject.determineColumnWidths();
      subject.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.en);
      expect(subject.currentColumnWidths.tax).toEqual(9001);
    });

    it('should set currentColumnWidths.tax to 9002 if language is French', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = spyOn(subject, '_getBrowserCultureLang').and.returnValue('fr');
      subject.rentalEquipmentColumnWidths.fr.tax = 9002;
      const result = subject.determineColumnWidths();
      subject.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.fr);
      expect(subject.currentColumnWidths.tax).toEqual(9002);
    });

    it('should set currentColumnWidths.tax to 9003 if language is German', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = spyOn(subject, '_getBrowserCultureLang').and.returnValue('de');
      subject.rentalEquipmentColumnWidths.de.tax = 9003;
      const result = subject.determineColumnWidths();
      subject.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.de);
      expect(subject.currentColumnWidths.tax).toEqual(9003);
    });
  });
});
