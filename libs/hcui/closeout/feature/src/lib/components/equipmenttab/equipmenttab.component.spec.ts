import { waitForAsync, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { EquipmenttabComponent } from './equipmenttab.component';
import { of, ReplaySubject, NEVER } from 'rxjs';
import { CloseoutFacade, EquipmentPayloadModel, EquipmentViewModel } from '@hcworkspace/hcui/closeout/data-access';
import { RateType } from '@hcworkspace/hcui/closeout/data-access';
import { GridRowManagerService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('EquipmenttabComponent', () => {
  let closeoutFacade: CloseoutFacade;
  let closeoutStateService: CloseoutStateService;
  let gridServiceStub: GridRowManagerService<EquipmentViewModel>;

  beforeEach(waitForAsync(() => {
    const featureToggleData = {
      TruEst_UKLicense: true,
    } as FeatureToggleData;
    closeoutFacade = MockService(CloseoutFacade);
    closeoutFacade.equipment$ = NEVER;

    closeoutStateService = MockService(CloseoutStateService);
    closeoutStateService.featureFlagData$ = of(featureToggleData);

    gridServiceStub = MockService(GridRowManagerService);
    spyOnAllFunctions(gridServiceStub);
    gridServiceStub.rowAdded$ = NEVER;
    gridServiceStub.rowUpdated$ = NEVER;
    gridServiceStub.rowDeleted$ = NEVER;

    TestBed.overrideProvider(GridRowManagerService, { useFactory: () => gridServiceStub });
    TestBed.configureTestingModule({
      declarations: [EquipmenttabComponent],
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
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: CloseoutStateService, useValue: closeoutStateService },
        { provide: GridRowManagerService, useValue: gridServiceStub },
        provideTranslocoLocale(),
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should provide the grid service with the instance of the grid after the view has initialised', async () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel;

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    const initializeMock = gridServiceStub.initialize as jest.Mock;
    expect(gridServiceStub.initialize).toHaveBeenCalled();
    expect(initializeMock.mock.calls[0][0]).toEqual(subject.dataGrid);
  });

  it('should configure the grid service to add new rows to the top of the grid.', async () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel;

    //Act
    fixture.detectChanges();

    // Assert
    const initializeMock = gridServiceStub.initialize as jest.Mock;
    expect(initializeMock.mock.calls[0][1].newRowPosition).toEqual('top');
  });

  it('should provide the grid service with the default data that is to be populated for a new row.', async () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel;

    //Act
    fixture.detectChanges();

    // Assert
    const initializeMock = gridServiceStub.initialize as jest.Mock;
    expect(initializeMock.mock.calls[0][1].newRowData).toEqual({
      equipment: null,
      quantity: 0,
      rentalLength: 0,
      rateType: RateType.Hourly,
      rentalRate: 0,
      initialTotal: 0,
      tax: 0,
      overhead: 0,
      markup: 0,
      adjustedTotal: 0,
      delete: false,
    });
  });

  it('should provide the grid service with the data to populate the grid', async () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [{ id: '1' }] } as EquipmentPayloadModel;

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    const initializeMock = gridServiceStub.initialize as jest.Mock;
    expect(initializeMock.mock.calls[0][2]).toEqual([{ id: '1' }]);
  });

  it('should emit a new payload that contains all items including the deleted items flagged as such when an item has been deleted', async () => {
    gridServiceStub.rowDeleted$ = new ReplaySubject(1);
    gridServiceStub.deleteRow = (id) => gridServiceStub.rowDeleted$.next({ id: id });

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [{ id: '1' }, { id: '2' }] } as EquipmentPayloadModel;

    const emitSpy = jest.spyOn(subject.save, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.deleteEquipmentItem({ row: { key: { id: '2' } } });

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ equipmentList: [{ id: '1' }, { id: '2', delete: true }] });
  });

  it('should emit a new payload that contains all items including the modified item when an item has been updated', async () => {
    gridServiceStub.rowUpdated$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = {
      equipmentList: [
        { id: '1', equipment: 'item a' },
        { id: '2', equipment: 'item b' },
      ] as EquipmentViewModel[],
    } as EquipmentPayloadModel; // Current payload with existing items

    const emitSpy = jest.spyOn(subject.save, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowUpdated$.next({ id: '1', equipment: 'item a edit' }); // Existing item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({
      equipmentList: [
        { id: '1', equipment: 'item a edit' },
        { id: '2', equipment: 'item b' },
      ],
    });
  });

  it('should emit a new payload that contains all items including a newly added item which has been edited and then emitted', async () => {
    gridServiceStub.rowAdded$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel; // // Current payload with no equipment items

    const emitSpy = jest.spyOn(subject.save, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowAdded$.next({ id: '1', equipment: 'item a' }); // New item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ equipmentList: [{ id: '1', equipment: 'item a' }] });
  });

  it('should update existing item totals when new data is received so that server side calculations are reflected', () => {
    const localItemForTest = { id: '1', description: 'item a', adjustedTotal: 0, initialTotal: 0 };
    gridServiceStub.applyHotUpdate = jest.fn().mockImplementation((id, updateFunc) => {
      updateFunc(localItemForTest); // call the actual update to check if applies the totals correctly to our item.
    });

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel;
    fixture.detectChanges();

    // Act
    subject.payloadModel = {
      equipmentList: [{ id: '1', adjustedTotal: 10, initialTotal: 20 }],
    } as EquipmentPayloadModel;

    // Assert
    expect((gridServiceStub.applyHotUpdate as jest.Mock).mock.calls[0][0]).toBe('1');
    expect(localItemForTest.adjustedTotal).toEqual(10);
    expect(localItemForTest.initialTotal).toEqual(20);
  });

  it('should NOT update item totals when setting the payload for the first time', () => {
    gridServiceStub.applyHotUpdate = jest.fn();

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
      subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel;

      const dataGridStub = {
        instance: {
          columnOption: jest.fn(),
        },
      };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption as any).toHaveBeenCalledWith('tax', 'visible', false);
    });

    it('should hide `overhead` column for UK license', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel;

      const dataGridStub = {
        instance: {
          columnOption: jest.fn(),
        },
      };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption as any).toHaveBeenCalledWith('overhead', 'visible', false);
    });

    it('should NOT hide `overhead` and `tax` columns for US license', () => {
      closeoutStateService.featureFlagData$ = of({ TruEst_UKLicense: false } as FeatureToggleData);

      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel;
      const dataGridStub = {
        instance: {
          columnOption: jest.fn(),
        },
      };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  it('should preventDefault only on delete keypress when caught with onKeyPress', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { equipmentList: [] } as EquipmentPayloadModel;
    fixture.detectChanges();

    const fakeEvent = {
      event: {
        keyCode: 88,
        preventDefault: function () {},
      },
    };
    jest.spyOn(fakeEvent.event, 'preventDefault');
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });

  it('should call gridService.addRow on addEquipment call', () => {
    gridServiceStub.initialize = jest.fn();
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    const eqSpy = jest.spyOn(gridServiceStub, 'addRow');
    subject.addEquipment();
    expect(eqSpy).toHaveBeenCalled();
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = jest.spyOn(subject, '_getBrowserCultureLang').mockReturnValue('');
      const result = subject.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.en);
    });

    it('should use the object for French if French', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = jest.spyOn(subject, '_getBrowserCultureLang').mockReturnValue('fr-FR');
      const result = subject.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.fr);
    });

    it('should use the object for German if Swiss German', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = jest.spyOn(subject, '_getBrowserCultureLang').mockReturnValue('de-CH');
      const result = subject.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.de);
    });

    it('should set currentColumnWidths.tax to 9001 if language is English', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;

      const languageSpy = jest.spyOn(subject, '_getBrowserCultureLang').mockReturnValue('en');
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

      const languageSpy = jest.spyOn(subject, '_getBrowserCultureLang').mockReturnValue('fr');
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

      const languageSpy = jest.spyOn(subject, '_getBrowserCultureLang').mockReturnValue('de');
      subject.rentalEquipmentColumnWidths.de.tax = 9003;
      const result = subject.determineColumnWidths();
      subject.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(subject.rentalEquipmentColumnWidths.de);
      expect(subject.currentColumnWidths.tax).toEqual(9003);
    });
  });
});
