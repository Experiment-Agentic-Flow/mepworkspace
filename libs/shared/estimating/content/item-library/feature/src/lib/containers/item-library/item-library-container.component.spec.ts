import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentListContainerComponent } from '@hcworkspace/shared/content/list-management/feature';
import { ContentListOptions, ImportOption } from '@hcworkspace/shared/content/list-management/model';
import { ImportItemsFacade, ImportItemsStatus } from '@hcworkspace/shared/estimating/content/item-library/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of } from 'rxjs';
import { FEATURE_SCOPE_IDENTIFIER } from '../../../feature-scope';
import { ItemLibraryToolbarComponent } from '../../components/item-library-toolbar/item-library-toolbar.component';
import { ItemLibraryGridColumnDefinition } from '../../grid-config/item-library-grid-column-definition';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { TrimbleContentExplorerContainerComponent } from '.././trimble-content-explorer-container/trimble-content-explorer-container.component';
import { ItemLibraryContainerComponent } from './item-library-container.component';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('ItemLibraryContainerComponent', () => {
  let component: ItemLibraryContainerComponent;
  let fixture: ComponentFixture<ItemLibraryContainerComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  let authenticateApi: AuthenticateApi;

  beforeEach(waitForAsync(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal(null);
      },
    });

    const itemLibraryGridColumnDefinition = MockService(ItemLibraryGridColumnDefinition, {
      getNAColumns(): any {
        return [
          { caption: 'labor1', dataField: 'labor1' },
          { caption: 'labor2', dataField: 'labor2' },
          { caption: 'labor3', dataField: 'labor3' },
        ];
      },
      getUKColumns(): any {
        return [
          { caption: 'laboruk1', dataField: 'laboruk1' },
          { caption: 'laboruk2', dataField: 'laboruk2' },
          { caption: 'laboruk3', dataField: 'laboruk3' },
        ];
      },
    });

    const importItemsFacade = MockService(ImportItemsFacade, {
      importStatus: signal(undefined),
      confirmImportSuccess$: EMPTY,
      confirmImportFailed$: EMPTY,
    });

    const toastService = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
        SharedUserInterfaceMepSpinnerModule,
      ],
      declarations: [
        ItemLibraryContainerComponent,
        MockComponent(ContentListContainerComponent),
        MockComponent(ItemLibraryToolbarComponent),
        MockComponent(TrimbleContentExplorerContainerComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        {
          provide: ItemLibraryGridColumnDefinition,
          useValue: itemLibraryGridColumnDefinition,
        },
        {
          provide: ImportItemsFacade,
          useFactory: () => importItemsFacade,
        },
        {
          provide: FeatureFlagsApi,
          useValue: featureFlagsApi,
        },
        {
          provide: MepToastService,
          useFactory: () => toastService,
        },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .overrideComponent(ItemLibraryContainerComponent, {
        set: {
          providers: [
            {
              provide: ItemLibraryGridColumnDefinition,
              useFactory: () => itemLibraryGridColumnDefinition,
            },
            {
              provide: AuthenticateApi,
              useValue: authenticateApi,
            },
          ],
        },
      })
      .compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ItemLibraryContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set the active toolbar item to TrimbleLibrary', () => {
      initComponent();

      expect(component.activeToolbarItem).toBe(ItemLibraryToolbarOptions.TrimbleLibrary);
    });

    it('should provide a storage key for the grid state', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));

      initComponent();

      expect(component.contentListOptions.listItemOptions.storageKey).toBe(
        'item-library-container-content-search-grid-user-state-user_123'
      );
    });
  });

  describe('Content list configuration when active toolbar is CustomLibrary', () => {
    let contentListContainerQuery;

    beforeEach(() => {
      initComponent();

      component.activeToolbarItem = ItemLibraryToolbarOptions.CustomLibrary;
      fixture.detectChanges();

      contentListContainerQuery = () => {
        return fixture.debugElement
          .query(By.directive(ContentListContainerComponent))
          .injector.get(ContentListContainerComponent);
      };
    });

    it('should set the list categories based on the feature scope identifier', () => {
      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.categories).toEqual([FEATURE_SCOPE_IDENTIFIER]);
    });

    it('should provide column options with the columns from the grid column definition', () => {
      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.columnOptions).toEqual([
        { caption: 'labor1', dataField: 'labor1' },
        { caption: 'labor2', dataField: 'labor2' },
        { caption: 'labor3', dataField: 'labor3' },
      ]);
    });

    it('should provide column options with the columns from the grid column definition', () => {
      featureFlagsApi.getFlagStatus = () => signal(true);
      initComponent();
      component.activeToolbarItem = ItemLibraryToolbarOptions.CustomLibrary;
      fixture.detectChanges();
      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.columnOptions).toEqual([
        { caption: 'laboruk1', dataField: 'laboruk1' },
        { caption: 'laboruk2', dataField: 'laboruk2' },
        { caption: 'laboruk3', dataField: 'laboruk3' },
      ]);
    });

    it('should disable the add item to list option', () => {
      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.isAddItemEnabled()).toBeFalsy();
    });

    it('should enable the create item option', () => {
      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.isCreateItemEnabled()).toBeTruthy();
    });

    [
      { isUKLicense: false, isImportAccubidClassicEnabled: true },
      { isUKLicense: true, isImportAccubidClassicEnabled: false },
    ].forEach((testData) => {
      it(`should ${
        testData.isImportAccubidClassicEnabled ? '' : 'not'
      } enable Accubid Classic import if ${testData.isUKLicense ? 'is UK license' : 'is not UK license'} `, () => {
        featureFlagsApi.getFlagStatus = (flag) => {
          return signal(flag === 'TruEst_UKLicense' ? testData.isUKLicense : false);
        };

        initComponent();
        component.activeToolbarItem = ItemLibraryToolbarOptions.CustomLibrary;
        fixture.detectChanges();

        const contentListContainer = contentListContainerQuery();

        expect(contentListContainer.options.isImportAccubidClassicEnabled).toEqual(
          testData.isImportAccubidClassicEnabled
        );
      });
    });

    [{ isImportCsvFileEnabled: true }, { isImportCsvFileEnabled: false }].forEach((testData) => {
      it(`should ${
        testData.isImportCsvFileEnabled ? '' : 'not'
      } enable CSV file import based on TruEst_ImportCsvFile feature flag`, () => {
        featureFlagsApi.getFlagStatus = (flag) => {
          return signal(flag === 'TruEst_ImportCsvFile' ? testData.isImportCsvFileEnabled : false);
        };

        initComponent();
        component.activeToolbarItem = ItemLibraryToolbarOptions.CustomLibrary;
        fixture.detectChanges();

        const contentListContainer = contentListContainerQuery();

        expect(contentListContainer.options.isImportCsvFileEnabled).toEqual(testData.isImportCsvFileEnabled);
      });
    });
  });

  describe('Content list configuration when active toolbar is TrimbleLibrary', () => {
    it('should not be available', () => {
      initComponent();

      component.activeToolbarItem = ItemLibraryToolbarOptions.TrimbleLibrary;
      fixture.detectChanges();

      const contentListContainer = fixture.debugElement.query(By.directive(ContentListContainerComponent));

      expect(contentListContainer).toBeNull();
    });
  });

  describe('Discard Changes', () => {
    let options: ContentListOptions;

    beforeEach(() => {
      initComponent();
      component.activeToolbarItem = ItemLibraryToolbarOptions.CustomLibrary;
      fixture.detectChanges();
      const contentListContainerComponent = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);
      options = contentListContainerComponent.options;
    });

    it('should allow deactivation when list items component cannot have deactivation process', () => {
      const emit = component.canDeactivate() as boolean;

      expect(emit).toBeTruthy();
    });

    it('should allow deactivation when list items component can deactivate', () => {
      options.listItemOptions.canComponentDeactivate = () => of(true);

      const emits = [];
      (component.canDeactivate() as Observable<boolean>).subscribe((response) => emits.push(response));

      expect(emits[0]).toBeTruthy();
    });

    it('should not allow deactivate when list items component cannot deactivate', () => {
      options.listItemOptions.canComponentDeactivate = () => of(false);

      const emits = [];
      (component.canDeactivate() as Observable<boolean>).subscribe((response) => emits.push(response));

      expect(emits[0]).toBeFalsy();
    });
  });

  describe('Import Items Popup', () => {
    it('should open the import items popup when the openPopup method is called', () => {
      initComponent();

      component.openPopup(ImportOption.csvImport);

      expect(component.isImportItemsPopupVisible).toBeTruthy();
      expect(component.importOptionSelected).toBe(ImportOption.csvImport);
    });

    it('should close the import items popup when cancel import is clicked', () => {
      initComponent();

      component.isImportItemsPopupVisible = true;

      component.onCancelImportClicked();

      expect(component.isImportItemsPopupVisible).toBeFalsy();
    });

    it('should close the import items popup when import is clicked', () => {
      initComponent();

      component.isImportItemsPopupVisible = true;

      component.onImportClicked();

      expect(component.isImportItemsPopupVisible).toBeFalsy();
    });

    it('should close the import items popup when popup is hiding', () => {
      initComponent();

      component.isImportItemsPopupVisible = true;

      component.onImportPopupHiding();

      expect(component.isImportItemsPopupVisible).toBeFalsy();
    });

    it('should cancel import when popup is hiding', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      jest.spyOn(importItemsFacade, 'fileImportCancelled');
      initComponent();

      component.isImportItemsPopupVisible = true;

      component.onImportPopupHiding();

      expect(importItemsFacade.fileImportCancelled).toHaveBeenCalled();
    });

    it('should not call cancel import when popup is hiding called but popup is not open', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      jest.spyOn(importItemsFacade, 'fileImportCancelled');
      initComponent();

      component.isImportItemsPopupVisible = false;

      component.onImportPopupHiding();

      expect(importItemsFacade.fileImportCancelled).not.toHaveBeenCalled();
    });
  });

  describe('Import Items Success', () => {
    it('should refresh item library list and list items when popup got close with import got success', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      const importSuccessSubject = new BehaviorSubject<any>({});
      importItemsFacade.confirmImportSuccess$ = importSuccessSubject.asObservable();

      initComponent();
      component.contentListOptions.refresh = new EventEmitter();
      jest.spyOn(component.contentListOptions.refresh, 'emit');

      component.isImportItemsPopupVisible = true;

      importSuccessSubject.next(ImportItemsStatus.importSuccess);

      expect(component.contentListOptions.refresh.emit).toHaveBeenCalled();
    });

    it('should show success toast message when popup got close with import got success', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      const importSuccessSubject = new BehaviorSubject<any>({});
      importItemsFacade.confirmImportSuccess$ = importSuccessSubject.asObservable();
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');
      initComponent();

      component.isImportItemsPopupVisible = true;

      importSuccessSubject.next(ImportItemsStatus.importSuccess);

      expect(toastService.success).toHaveBeenCalledWith('itemLibrary.importItems.importSuccess');
    });
  });

  describe('Confirm Import Failure', () => {
    it('should show error toast message when confirming the import failed', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      const importFailedSubject = new BehaviorSubject<any>({});
      importItemsFacade.confirmImportFailed$ = importFailedSubject.asObservable();
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      initComponent();

      importFailedSubject.next(ImportItemsStatus.confirmingImportFailed);

      expect(toastService.error).toHaveBeenCalledWith('itemLibrary.importItems.confirmingImportFailed');
    });
  });

  describe('onActiveToolbarItemChange', () => {
    it('should set the active toolbar item', () => {
      initComponent();

      component.onActiveToolbarItemChange(ItemLibraryToolbarOptions.CustomLibrary);

      expect(component.activeToolbarItem).toBe(ItemLibraryToolbarOptions.CustomLibrary);
    });
  });

  describe('when active toolbar is TrimbleLibrary', () => {
    it('should show the trimble item library container', () => {
      initComponent();

      component.activeToolbarItem = ItemLibraryToolbarOptions.TrimbleLibrary;
      fixture.detectChanges();

      const trimbleItemLibraryContainer = fixture.debugElement
        .query(By.directive(TrimbleContentExplorerContainerComponent))
        .injector.get(TrimbleContentExplorerContainerComponent);

      expect(trimbleItemLibraryContainer).not.toBeNull();
    });
  });

  describe('Confirming import', () => {
    it('should display a busy spinner while confirming', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      let importStatusSignal = signal(ImportItemsStatus.confirmingImport);
      importItemsFacade.importStatus = importStatusSignal;
      initComponent();

      importStatusSignal.set(ImportItemsStatus.confirmingImport);

      expect(component.showBusy()).toBeTruthy();

      importStatusSignal.set(ImportItemsStatus.importSuccess);

      expect(component.showBusy()).toBeFalsy();
    });
  });

  describe('Cancel import', () => {
    it('should display a busy spinner while cancelling', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      let importStatusSignal = signal(ImportItemsStatus.confirmingImport);
      importItemsFacade.importStatus = importStatusSignal;
      initComponent();

      importStatusSignal.set(ImportItemsStatus.importCancelling);

      expect(component.showBusy()).toBeTruthy();

      importStatusSignal.set(undefined);

      expect(component.showBusy()).toBeFalsy();
    });
  });
});
