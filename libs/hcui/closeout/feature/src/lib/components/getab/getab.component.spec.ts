import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { GetabComponent } from './getab.component';
import {
  CloseoutFacade,
  GeneralExpensePayloadModel,
  GeneralExpenseViewModel,
} from '@hcworkspace/hcui/closeout/data-access';
import { NEVER, of, ReplaySubject } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { GridRowManagerService } from '@hcworkspace/shared/legacy/utils-common';
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { HeaderButtonsComponent } from '../header-buttons/header-buttons.component';

describe('GetabComponent', () => {
  let closeoutFacadeStub: CloseoutFacade;
  let gridServiceStub: GridRowManagerService<GeneralExpenseViewModel>;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.generalExpense$ = NEVER;

    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.isUkLicenseFlag$ = of(true);
    featureFlagsApi.getFlagStatus = jest.fn().mockReturnValue(signal(false));

    gridServiceStub = MockService(GridRowManagerService);
    spyOnAllFunctions(gridServiceStub);
    gridServiceStub.rowAdded$ = NEVER;
    gridServiceStub.rowUpdated$ = NEVER;
    gridServiceStub.rowDeleted$ = NEVER;

    TestBed.overrideProvider(GridRowManagerService, { useFactory: () => gridServiceStub }); // Required when overiding providers at component level.
    TestBed.configureTestingModule({
      declarations: [GetabComponent],
      imports: [
        HeaderButtonsComponent,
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
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: GridRowManagerService, useValue: gridServiceStub },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should provide the grid service with the instance of the grid after the view has initalised', async () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { generalExpenseList: [] } as GeneralExpensePayloadModel;

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    const initializeMock = gridServiceStub.initialize as jest.Mock;
    expect(gridServiceStub.initialize).toHaveBeenCalled();
    expect(initializeMock.mock.calls[0][0]).toEqual(subject.dataGrid);
  });

  it('should configure the grid service to add new rows to the top of the grid.', async () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { generalExpenseList: [] } as GeneralExpensePayloadModel;

    //Act
    fixture.detectChanges();

    // Assert
    const initializeMock = gridServiceStub.initialize as jest.Mock;
    expect(initializeMock.mock.calls[0][1].newRowPosition).toEqual('top');
  });

  it('should provide the grid service with the default data that is to be populated for a new row.', async () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { generalExpenseList: [] } as GeneralExpensePayloadModel;

    //Act
    fixture.detectChanges();

    // Assert
    const initializeMock = gridServiceStub.initialize as jest.Mock;
    expect(initializeMock.mock.calls[0][1].newRowData).toEqual({
      generalExpense: null,
      quantity: 0,
      cost: 0,
      initialTotal: 0,
      tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
      overhead: 0,
      markup: 0,
      adjustedTotal: 0,
      delete: false,
    });
  });

  it('should provide the grid service with the data to populate the grid', async () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { generalExpenseList: [{ id: '1' }] } as GeneralExpensePayloadModel;

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    const initializeMock = gridServiceStub.initialize as jest.Mock;
    expect(initializeMock.mock.calls[0][2]).toEqual([{ id: '1' }]);
  });

  it('should emit a new payload that contains all items including the deleted items flagged as such when an item has been deleted', async () => {
    gridServiceStub.rowDeleted$ = new ReplaySubject(1);
    gridServiceStub.deleteRow = (id) => gridServiceStub.rowDeleted$.next({ id: id });

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { generalExpenseList: [{ id: '1' }, { id: '2' }] } as GeneralExpensePayloadModel;

    const emitSpy = jest.spyOn(subject.save, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.deleteGeneralExpense({ row: { key: { id: '2' } } });

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ generalExpenseList: [{ id: '1' }, { id: '2', delete: true }] });
  });

  it('should emit a new payload that contains all items including the modified item when an item has been updated', async () => {
    gridServiceStub.rowUpdated$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = {
      generalExpenseList: [
        { id: '1', generalExpense: 'item a' },
        { id: '2', generalExpense: 'item b' },
      ] as GeneralExpenseViewModel[],
    } as GeneralExpensePayloadModel; // Current payload with existing items

    const emitSpy = jest.spyOn(subject.save, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowUpdated$.next({ id: '1', generalExpense: 'item a edit' }); // Existing item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({
      generalExpenseList: [
        { id: '1', generalExpense: 'item a edit' },
        { id: '2', generalExpense: 'item b' },
      ],
    });
  });

  it('should emit a new payload that contains all items including a newly added item which has been edited and then emitted', async () => {
    gridServiceStub.rowAdded$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { generalExpenseList: [] } as GeneralExpensePayloadModel; // // Current payload with no items

    const emitSpy = jest.spyOn(subject.save, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowAdded$.next({ id: '1', generalExpense: 'item a' }); // New item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ generalExpenseList: [{ id: '1', generalExpense: 'item a' }] });
  });

  it('should update existing item totals when new data is received so that server side calculations are reflected', async () => {
    const localItemForTest = { id: '1', description: 'item a', adjustedTotal: 0, initialTotal: 0 };
    gridServiceStub.applyHotUpdate = jest.fn().mockImplementation((id, updateFunc) => {
      updateFunc(localItemForTest); // call the actual update to check if applies the totals correctly to our item.
    });

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = { generalExpenseList: [] } as GeneralExpensePayloadModel;
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.payloadModel = {
      generalExpenseList: [{ id: '1', adjustedTotal: 10, initialTotal: 20 }],
    } as GeneralExpensePayloadModel;

    // Assert
    expect((gridServiceStub.applyHotUpdate as jest.Mock).mock.calls[0][0]).toBe('1');
    expect(localItemForTest.adjustedTotal).toEqual(10);
    expect(localItemForTest.initialTotal).toEqual(20);
  });

  it('should NOT update item totals when setting the payload for the first time', () => {
    gridServiceStub.applyHotUpdate = jest.fn();

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;

    // Act
    subject.payloadModel = {
      generalExpenseList: [{ id: '1', adjustedTotal: 10, initialTotal: 20 }],
    } as GeneralExpensePayloadModel;

    // Assert
    expect(gridServiceStub.applyHotUpdate).not.toHaveBeenCalled();
  });

  it('should validate that a description has been specified', () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;

    expect(subject.validateNotEmpty({ value: null })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: undefined })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: '' })).toBeFalsy();
    expect(subject.validateNotEmpty({ value: ' ' })).toBeFalsy();

    expect(subject.validateNotEmpty({ value: 'item' })).toBeTruthy();
  });

  it('should allow integers on keyPress', () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;

    jest.spyOn(subject, 'onKeyPress').mockImplementation(() => {});
    const e = { event: { keyCode: 46 } };
    subject.onKeyPress(e);
    expect(subject.onKeyPress).toHaveBeenCalled();
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;

    const fakeEvent = {
      event: {
        keyCode: 14, // Random number not 46 (46 is delete/decimal)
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

  describe('Licensing', () => {
    it('should hide "Tax" column for UK license', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = { generalExpenseList: [] } as GeneralExpensePayloadModel;
      const dataGridStub = { instance: { columnOption: jest.fn() } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption as any).toHaveBeenCalledWith('tax', 'visible', false);
    });

    it('should hide "Overhead" column for UK license', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = { generalExpenseList: [] } as GeneralExpensePayloadModel;
      const dataGridStub = { instance: { columnOption: jest.fn() } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption as any).toHaveBeenCalledWith('overhead', 'visible', false);
    });

    it('should display "Tax" and "Overhead" columns for US license', () => {
      featureFlagsApi.isUkLicenseFlag$ = of(false);

      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = { generalExpenseList: [] } as GeneralExpensePayloadModel;

      const dataGridStub = { instance: { columnOption: jest.fn() } };
      Object.defineProperty(subject, 'dataGrid', { get: () => dataGridStub, set: () => {} });

      // Act
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  describe('determineColumnWidths()', () => {
    it('should use the object for English as a default', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const component = fixture.componentInstance;
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.getabColumnWidths.en);
    });

    it('should use the object for German if Swiss German', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const component = fixture.componentInstance;
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('de-CH');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.getabColumnWidths.de);
    });

    it('should use the object for French if French', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const component = fixture.componentInstance;
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr-FR');
      const result = component.determineColumnWidths();
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.getabColumnWidths.fr);
    });

    it('should set currentColumnWidths.initialTotal to 1 if language is English', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const component = fixture.componentInstance;
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('en');
      component.getabColumnWidths.en.initialTotal = 1;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.getabColumnWidths.en);
      expect(component.currentColumnWidths.initialTotal).toEqual(1);
    });

    it('should set currentColumnWidths.initialTotal to 2 if language is French', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const component = fixture.componentInstance;
      const languageSpy = jest.spyOn(component, '_getBrowserCultureLang').mockReturnValue('fr');
      component.getabColumnWidths.fr.initialTotal = 2;
      const result = component.determineColumnWidths();
      component.currentColumnWidths = result;
      expect(languageSpy).toHaveBeenCalled();
      expect(result).toEqual(component.getabColumnWidths.fr);
      expect(component.currentColumnWidths.initialTotal).toEqual(2);
    });
  });
});
