import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgModel } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { DxLoadPanelComponent } from 'devextreme-angular/ui/load-panel';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { EVENT_ED_PD_SELECTOR, languageEnglish } from '../../../../../../common/data-access/src/lib/common.constants';
import { DeviceDataId, NavigationServiceAction } from '../../../../../../common/data-access/src/lib/common.models';
import { LocaleService } from '../../../../../../common/data-access/src/lib/i18n/locale.service';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { PdSelectorAction, SelectionDevice } from '../../../../../data-access/src/lib/+state/protectivedevice.models';
import { ProtectivedeviceSelectorComponent } from './protectivedevice-selector.component';

// Create a mock for the LocaleService
const mockLocaleService = {
  getLocale: () => 'en-US',
  registerAllLocales: () => {}
};

jest.mock('@hcworkspace/shared/platform/gainsight/util', () => ({
    AptrinsicService: jest.fn().mockImplementation(() => ({}))
}));

describe('ProtectivedeviceSelectorComponent', () => {
  const baseDeviceData = {
    id: {
      manufacturer: "m1",
      family: "f1",
      type: "t1",
      protection: "p1"
    } as DeviceDataId,
    category: "c1",
    manufacturer: "m1 display",
    family: "f1 display",
    type: "t1 display",
    protection: "p1 display",
    ratings: [6, 10, 15, 42]
  };

  let component: ProtectivedeviceSelectorComponent;
  let fixture: ComponentFixture<ProtectivedeviceSelectorComponent>;
  let protectivedeviceFacadeStub: ProtectivedeviceFacade;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  function createComponent() {
    fixture = TestBed.createComponent(ProtectivedeviceSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    protectivedeviceFacadeStub = MockService(ProtectivedeviceFacade);
    protectivedeviceFacadeStub.getFilteredResponse$ = EMPTY;
    protectivedeviceFacadeStub.getCurrentlySelectedDevice$ = EMPTY;
    protectivedeviceFacadeStub.inputEnabledSignal = signal(false);
    aptrinsicService = {
        aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceSelectorComponent, BrowserAnimationsModule, RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: [languageEnglish], defaultLang: languageEnglish }
        })],
      providers: [{ provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
      provideMockStore(),
        ProtectivedeviceSelectorNavigationService,
        { provide: LocaleService, useValue: mockLocaleService },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceSelectorComponent);
    component = fixture.componentInstance;
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    fixture.detectChanges();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should set loading false when facade emits filtered response', () => {
    // Arrange
    const filteredResponse$ = new BehaviorSubject<any>(null);
    protectivedeviceFacadeStub.getFiltered = jest.fn();
    protectivedeviceFacadeStub.getFilteredResponse$ = filteredResponse$.asObservable();
    protectivedeviceFacadeStub.getCurrentlySelectedDevice$ = EMPTY;
    protectivedeviceFacadeStub.inputEnabledSignal = signal(true);

    createComponent();

    // Act
    filteredResponse$.next({
      pageIndex: 0,
      totalItems: 0,
      items: [],
      options: { categories: [], manufacturers: [], families: [], types: [], protections: [] }
    });
    fixture.detectChanges();

    // Assert
    expect(protectivedeviceFacadeStub.getFiltered).toHaveBeenCalled();
    expect(component.isLoadingSignal()).toBe(false);
  });

  it('should render dx-load-panel with visible input bound to true while loading', () => {
    // Arrange
    component.isLoadingSignal.set(true);

    // Act
    fixture.detectChanges();
    const loadPanel = fixture.debugElement.query(By.directive(DxLoadPanelComponent));

    // Assert
    expect(loadPanel).toBeTruthy();
    expect(loadPanel.componentInstance.visible).toBe(true);
  });

  it('should updateFilters', () => {
    let getFilteredResponse = {
      pageIndex: 0,
      totalItems: 0,
      items: [],
      options: {
        categories: [
          { value: "1st category option", count: 1 },
          { value: "2nd category option", count: 1 },
          { value: "3rd category option", count: 1 }
        ],
        manufacturers: [
          { value: "1st manufacturer option", count: 1 },
          { value: "2nd manufacturer option", count: 1 },
          { value: "3rd manufacturer option", count: 1 }
        ],
        families: [
          { value: "1st family option", count: 1 },
          { value: "2nd family option", count: 1 },
          { value: "3rd family option", count: 1 }
        ],
        types: [
          { value: "1st type option", count: 1 },
          { value: "2nd type option", count: 1 },
          { value: "3rd type option", count: 1 }
        ],
        protections: [
          { value: "1st protection option", count: 1 },
          { value: "2nd protection option", count: 1 },
          { value: "3rd protection option", count: 1 }
        ]
      }
    };
    component.updateFilters(getFilteredResponse);

    //
    // categoryFilterOpts
    //

    expect(component.categoryFilterOpts!.options.length).toBe(3);

    expect(component.categoryFilterOpts!.options[0].displayValue).toBe("1st category option");
    expect(component.categoryFilterOpts!.options[0].isSelected).toBe(false);
    expect(component.categoryFilterOpts!.options[0].value).toBe("1st category option");

    expect(component.categoryFilterOpts!.options[1].displayValue).toBe("2nd category option");
    expect(component.categoryFilterOpts!.options[1].isSelected).toBe(false);
    expect(component.categoryFilterOpts!.options[1].value).toBe("2nd category option");

    expect(component.categoryFilterOpts!.options[2].displayValue).toBe("3rd category option");
    expect(component.categoryFilterOpts!.options[2].isSelected).toBe(false);
    expect(component.categoryFilterOpts!.options[2].value).toBe("3rd category option");

    //
    // manufacturerFilterOpts
    //

    expect(component.manufacturerFilterOpts!.options.length).toBe(3);

    expect(component.manufacturerFilterOpts!.options[0].displayValue).toBe("1st manufacturer option");
    expect(component.manufacturerFilterOpts!.options[0].isSelected).toBe(false);
    expect(component.manufacturerFilterOpts!.options[0].value).toBe("1st manufacturer option");

    expect(component.manufacturerFilterOpts!.options[1].displayValue).toBe("2nd manufacturer option");
    expect(component.manufacturerFilterOpts!.options[1].isSelected).toBe(false);
    expect(component.manufacturerFilterOpts!.options[1].value).toBe("2nd manufacturer option");

    expect(component.manufacturerFilterOpts!.options[2].displayValue).toBe("3rd manufacturer option");
    expect(component.manufacturerFilterOpts!.options[2].isSelected).toBe(false);
    expect(component.manufacturerFilterOpts!.options[2].value).toBe("3rd manufacturer option");

    //
    // familyFilterOpts
    //

    expect(component.familyFilterOpts!.options.length).toBe(3);

    expect(component.familyFilterOpts!.options[0].displayValue).toBe("1st family option");
    expect(component.familyFilterOpts!.options[0].isSelected).toBe(false);
    expect(component.familyFilterOpts!.options[0].value).toBe("1st family option");

    expect(component.familyFilterOpts!.options[1].displayValue).toBe("2nd family option");
    expect(component.familyFilterOpts!.options[1].isSelected).toBe(false);
    expect(component.familyFilterOpts!.options[1].value).toBe("2nd family option");

    expect(component.familyFilterOpts!.options[2].displayValue).toBe("3rd family option");
    expect(component.familyFilterOpts!.options[2].isSelected).toBe(false);
    expect(component.familyFilterOpts!.options[2].value).toBe("3rd family option");

    //
    // typeFilterOpts
    //

    expect(component.typeFilterOpts!.options.length).toBe(3);

    expect(component.typeFilterOpts!.options[0].displayValue).toBe("1st type option");
    expect(component.typeFilterOpts!.options[0].isSelected).toBe(false);
    expect(component.typeFilterOpts!.options[0].value).toBe("1st type option");

    expect(component.typeFilterOpts!.options[1].displayValue).toBe("2nd type option");
    expect(component.typeFilterOpts!.options[1].isSelected).toBe(false);
    expect(component.typeFilterOpts!.options[1].value).toBe("2nd type option");

    expect(component.typeFilterOpts!.options[2].displayValue).toBe("3rd type option");
    expect(component.typeFilterOpts!.options[2].isSelected).toBe(false);
    expect(component.typeFilterOpts!.options[2].value).toBe("3rd type option");

    //
    // protectionFilterOpts
    //

    expect(component.protectionFilterOpts!.options.length).toBe(3);

    expect(component.protectionFilterOpts!.options[0].displayValue).toBe("1st protection option");
    expect(component.protectionFilterOpts!.options[0].isSelected).toBe(false);
    expect(component.protectionFilterOpts!.options[0].value).toBe("1st protection option");

    expect(component.protectionFilterOpts!.options[1].displayValue).toBe("2nd protection option");
    expect(component.protectionFilterOpts!.options[1].isSelected).toBe(false);
    expect(component.protectionFilterOpts!.options[1].value).toBe("2nd protection option");

    expect(component.protectionFilterOpts!.options[2].displayValue).toBe("3rd protection option");
    expect(component.protectionFilterOpts!.options[2].isSelected).toBe(false);
    expect(component.protectionFilterOpts!.options[2].value).toBe("3rd protection option");
  });

  it('should updateFilter', () => {
    let selectedOpts = [
      "1st option",
      "3rd option"
    ];

    let options = [
      { value: "1st option", count: 1 },
      { value: "2nd option", count: 2 },
      { value: "3rd option", count: 3 }
    ];

    let filterOpts = component.updateFilter(selectedOpts, options);

    expect(filterOpts.options.length).toBe(3);

    expect(filterOpts.options[0].displayValue).toBe("1st option");
    expect(filterOpts.options[0].isSelected).toBe(true);
    expect(filterOpts.options[0].value).toBe("1st option");

    expect(filterOpts.options[1].displayValue).toBe("2nd option");
    expect(filterOpts.options[1].isSelected).toBe(false);
    expect(filterOpts.options[1].value).toBe("2nd option");

    expect(filterOpts.options[2].displayValue).toBe("3rd option");
    expect(filterOpts.options[2].isSelected).toBe(true);
    expect(filterOpts.options[2].value).toBe("3rd option");
  });

  it('should onFilterUpdated for onManufacturerFilterUpdated', () => {
    component.familyFilterOpts = { options: [] };
    component.selectedManufacturerOpts = [];
    component.typeFilterOpts = { options: [] };
    component.selectedFamilyOpts = [];
    component.protectionFilterOpts = { options: [] };
    component.selectedTypeOpts = [];

    let manufacturerFilterOpts = {
      options: [
        { displayValue: "display 1st manufacturer option", isSelected: true, value: "1st manufacturer option", count: 1 },
        { displayValue: "display 2nd manufacturer option", isSelected: false, value: "2nd manufacturer option", count: 2 },
        { displayValue: "display 3rd manufacturer option", isSelected: true, value: "3rd manufacturer option", count: 3 }
      ]
    };
    component.onFilterUpdated(manufacturerFilterOpts, PdSelectorAction.ModifyManufacturerFilter);

    expect(component.action).toBe(PdSelectorAction.ModifyManufacturerFilter);
    expect(component.lastAddedPage).toBe(0);

    expect(component.selectedManufacturerOpts!.length).toBe(2);

    expect(component.selectedManufacturerOpts![0]).toBe("1st manufacturer option");
    expect(component.selectedManufacturerOpts![1]).toBe("3rd manufacturer option");
  });

  it('should onFilterUpdated for onFamilyFilterUpdated', () => {
    component.typeFilterOpts = { options: [] };
    component.selectedFamilyOpts = [];
    component.protectionFilterOpts = { options: [] };
    component.selectedTypeOpts = [];

    let familyFilterOpts = {
      options: [
        { displayValue: "display 1st family option", isSelected: true, value: "1st family option", count: 1 },
        { displayValue: "display 2nd family option", isSelected: false, value: "2nd family option", count: 2 },
        { displayValue: "display 3rd family option", isSelected: true, value: "3rd family option", count: 3 }
      ]
    };
    component.onFilterUpdated(familyFilterOpts, PdSelectorAction.ModifyFamilyFilter);

    expect(component.action).toBe(PdSelectorAction.ModifyFamilyFilter);
    expect(component.lastAddedPage).toBe(0);

    expect(component.selectedFamilyOpts!.length).toBe(2);

    expect(component.selectedFamilyOpts![0]).toBe("1st family option");
    expect(component.selectedFamilyOpts![1]).toBe("3rd family option");
  });

  it('should onFilterUpdated for onTypeFilterUpdated', () => {
    component.protectionFilterOpts = { options: [] };
    component.selectedTypeOpts = [];

    let typeFilterOpts = {
      options: [
        { displayValue: "display 1st type option", isSelected: true, value: "1st type option", count: 1 },
        { displayValue: "display 2nd type option", isSelected: false, value: "2nd type option", count: 2 },
        { displayValue: "display 3rd type option", isSelected: true, value: "3rd type option", count: 3 }
      ]
    };
    component.onFilterUpdated(typeFilterOpts, PdSelectorAction.ModifyTypeFilter);

    expect(component.action).toBe(PdSelectorAction.ModifyTypeFilter);
    expect(component.lastAddedPage).toBe(0);

    expect(component.selectedTypeOpts!.length).toBe(2);

    expect(component.selectedTypeOpts![0]).toBe("1st type option");
    expect(component.selectedTypeOpts![1]).toBe("3rd type option");
  });

  it('should onFilterUpdated for onProtectionFilterUpdated', () => {
    let protectionFilterOpts = {
      options: [
        { displayValue: "display 1st protection option", isSelected: true, value: "1st protection option", count: 1 },
        { displayValue: "display 2nd protection option", isSelected: false, value: "2nd protection option", count: 2 },
        { displayValue: "display 3rd protection option", isSelected: true, value: "3rd protection option", count: 3 }
      ]
    };
    component.onFilterUpdated(protectionFilterOpts, PdSelectorAction.ModifyProtectionFilter);

    expect(component.action).toBe(PdSelectorAction.ModifyProtectionFilter);
    expect(component.lastAddedPage).toBe(0);

    expect(component.selectedProtectionOpts!.length).toBe(2);

    expect(component.selectedProtectionOpts![0]).toBe("1st protection option");
    expect(component.selectedProtectionOpts![1]).toBe("3rd protection option");
  });

  it('should updateSelectedOptions', () => {
    let filterOpts = {
      options: [
        { displayValue: "display 1st option", isSelected: true, value: "1st option", count: 1 },
        { displayValue: "display 2nd option", isSelected: false, value: "2nd option", count: 2 },
        { displayValue: "display 3rd option", isSelected: true, value: "3rd option", count: 3 }
      ]
    };
    let selectedOpts = component.updateSelectedOptions(filterOpts);

    expect(selectedOpts.length).toBe(2);

    expect(selectedOpts[0]).toBe("1st option");
    expect(selectedOpts[1]).toBe("3rd option");
  });

 describe('select', () => {

    beforeEach(() => {
      navigationService.action = NavigationServiceAction.Cancel;
      navigationService.selectedDevice = undefined;
      navigationService.deviceCallerPath = '';
    });

    it('should set navigationService.action to Select and set deviceDataId when id is not null', () => {
      const selectionDevice = { deviceData: { ...baseDeviceData }, rating: 42 } as SelectionDevice;

      component.select(selectionDevice);

      expect(navigationService.action).toBe(NavigationServiceAction.Select);
      expect(navigationService.deviceDataId).toBe(selectionDevice.deviceData.id);
    });

    it('should NOT set deviceDataId when id is null', () => {
      const selectionDevice = { deviceData: { ...baseDeviceData, id: null }, rating: 42 } as SelectionDevice;
      navigationService.deviceDataId = { manufacturer: 'old', family: 'old', type: 'old', protection: 'old' };

      component.select(selectionDevice);

      expect(navigationService.deviceDataId).toEqual({ manufacturer: 'old', family: 'old', type: 'old', protection: 'old' });
    });

    const isAutoRatingCases = [
      { desc: 'should set isAutoRating to true when rating is -1', rating: -1, expectedIsAutoRating: true },
      { desc: 'should set isAutoRating to false when rating is not -1', rating: 42, expectedIsAutoRating: false },
    ];

    it.each(isAutoRatingCases)('$desc', ({ rating, expectedIsAutoRating }) => {
      const selectionDevice = { deviceData: { ...baseDeviceData }, rating } as SelectionDevice;

      component.select(selectionDevice);

      expect(navigationService.isAutoRating).toBe(expectedIsAutoRating);
      expect(navigationService.rating).toBe(rating);
    });

    const oldRatingCases = [
      { desc: 'OldRating should be "Auto" when previousRating is undefined', previousRating: undefined, expectedOldRating: 'Auto' },
      { desc: 'OldRating should be "Auto" when previousRating is -1', previousRating: -1, expectedOldRating: 'Auto' },
      { desc: 'OldRating should be rating string when previousRating is a positive number', previousRating: 16, expectedOldRating: '16 A' },
    ];

    it.each(oldRatingCases)('$desc', ({ previousRating, expectedOldRating }) => {
      navigationService.selectedDevice = previousRating !== undefined
        ? { rating: previousRating } as any
        : undefined;
      const selectionDevice = { deviceData: { ...baseDeviceData }, rating: 42 } as SelectionDevice;

      component.select(selectionDevice);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        expect.objectContaining({ OldRating: expectedOldRating })
      );
    });

    const newRatingCases = [
      { desc: 'NewRating should be "Auto" when currentRating is -1', rating: -1, expectedNewRating: 'Auto' },
      { desc: 'NewRating should be rating string when currentRating is not -1', rating: 25, expectedNewRating: '25 A' },
    ];

    it.each(newRatingCases)('$desc', ({ rating, expectedNewRating }) => {
      const selectionDevice = { deviceData: { ...baseDeviceData }, rating } as SelectionDevice;

      component.select(selectionDevice);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        expect.objectContaining({ NewRating: expectedNewRating })
      );
    });

    const componentIdCases = [
      {
        desc: 'ComponentId should be extracted from cable path',
        path: '/cable/proj1/comp1/protection',
        expectedComponentId: 'comp1',
        expectedContext: 'Select command has been called for Protective Device (Cable)',
      },
      {
        desc: 'ComponentId should be extracted from db incomerprotection path',
        path: '/db/proj1/comp1/incomerprotection',
        expectedComponentId: 'comp1',
        expectedContext: 'Select command has been called for Protective Device (Distribution Board)',
      },
      {
        desc: 'ComponentId should be extracted from supply path',
        path: '/supply/proj1/comp1/protection',
        expectedComponentId: 'comp1',
        expectedContext: 'Select command has been called for Protective Device (Supply)',
      },
      {
        desc: 'ComponentId should be extracted from pd/combination path',
        path: '/pd/combination/proj1/comp1/loc1',
        expectedComponentId: 'comp1',
        expectedContext: 'Select command has been called for Protective Device (Combination)',
      },
      {
        desc: 'ComponentId should be extracted from pd/ocpd path',
        path: '/pd/ocpd/proj1/comp1/loc1',
        expectedComponentId: 'comp1',
        expectedContext: 'Select command has been called for Protective Device (OCPD)',
      },
      {
        desc: 'ComponentId should be extracted from pd/addonrcd path',
        path: '/pd/addonrcd/proj1/comp1/loc1',
        expectedComponentId: 'comp1',
        expectedContext: 'Select command has been called for Protective Device (RCD)',
      },
      {
        desc: 'ComponentId should be extracted from pd/addonafdd path',
        path: '/pd/addonafdd/proj1/comp1/loc1',
        expectedComponentId: 'comp1',
        expectedContext: 'Select command has been called for Protective Device (AFDD)',
      },
      {
        desc: 'ComponentId should be "UNKNOWN" when path does not match any pattern',
        path: '/unknown/path',
        expectedComponentId: 'UNKNOWN',
        expectedContext: null,
      },
    ];

    it.each(componentIdCases)('$desc', ({ path, expectedComponentId, expectedContext }) => {
      navigationService.deviceCallerPath = path;
      const selectionDevice = { deviceData: { ...baseDeviceData }, rating: 42 } as SelectionDevice;

      component.select(selectionDevice);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        expect.objectContaining({
          ComponentId: expectedComponentId,
          TriggeredFrom: expectedContext,
        })
      );
    });

    it('should call router.navigate with the deviceCallerPath', () => {
      const routerSpy = jest.spyOn((component as any).router, 'navigate');
      navigationService.deviceCallerPath = '/cable/proj1/comp1/protection';
      const selectionDevice = { deviceData: { ...baseDeviceData }, rating: 42 } as SelectionDevice;

      component.select(selectionDevice);

      expect(routerSpy).toHaveBeenCalledWith(
        ['/cable/proj1/comp1/protection'],
        expect.objectContaining({ state: expect.any(Object) })
      );
    });
  });

  it('should isCancelButtonVisible', () => {
    navigationService.deviceCallerPath = "";
    expect(component.isCancelButtonVisible()).toBe(false);

    navigationService.deviceCallerPath = "42";
    expect(component.isCancelButtonVisible()).toBe(true);
  });

  it('should getRatingDisplayValue', () => {

    component.currentlySelectedDevice = undefined;

    expect(component.getRatingDisplayValue(-1)).toBe("pd.general.auto");
    expect(component.getRatingDisplayValue(1)).toBe("pd.general.auto");
    expect(component.getRatingDisplayValue(2)).toBe("pd.general.auto");
    expect(component.getRatingDisplayValue(42)).toBe("pd.general.auto");

    component.currentlySelectedDevice = {
      deviceData: { ...baseDeviceData },
      rating: 42,
      ratings: [...baseDeviceData.ratings]
    } as SelectionDevice;

    expect(component.getRatingDisplayValue(6)).toBe("6");
    expect(component.getRatingDisplayValue(10)).toBe("10");
    expect(component.getRatingDisplayValue(15)).toBe("15");
    expect(component.getRatingDisplayValue(42)).toBe("42");
    
    expect(component.getRatingDisplayValue(-1)).toBe("pd.general.auto");
    expect(component.getRatingDisplayValue(0)).toBe("pd.general.auto");
    expect(component.getRatingDisplayValue(43)).toBe("pd.general.auto");

  });

  it('should isSelectedItemVisible' , () => {

    component.currentlySelectedDevice= undefined;

    expect(component.isSelectedItemVisible()).toBe(false);

    component.currentlySelectedDevice = {
      deviceData: { ...baseDeviceData },
      rating: 42,
      ratings: [...baseDeviceData.ratings]
    } as SelectionDevice;

    expect(component.isSelectedItemVisible()).toBe(true);
  });

  it('should clearFilters', () =>{

    component.selectedCategoryOpts = [
      "1st category option",
      "3rd category option"
    ]

    component.selectedManufacturerOpts = [
      "1st manufacturer option",
      "3rd manufacturer option"
    ]

    component.selectedFamilyOpts = [
      "1st family option",
      "3rd family option"
    ]

    component.selectedTypeOpts = [
      "1st type option",
      "3rd type option"
    ]

    component.selectedProtectionOpts = [
      "1st protection option",
      "3rd protection option"
    ]
    // Check that at least one option is selected (true)
    expect(component.anyFilterSelected()).toBe(true);

    // Clear the filters.
    component.clearFilters();
    
    // Check that no option is selected (false)
    expect(component.anyFilterSelected()).toBe(false);

    expect(component.action).toBe(PdSelectorAction.ClearFilters);

    expect(component.lastAddedPage).toBe(0);

    expect(component.selectedCategoryOpts!.length).toBe(0);

    expect(component.selectedManufacturerOpts!.length).toBe(0);

    expect(component.selectedFamilyOpts!.length).toBe(0);

    expect(component.selectedTypeOpts!.length).toBe(0); 

    expect(component.selectedProtectionOpts!.length).toBe(0);
  })

  describe('setListLayout', () => {
    it('should set isLayoutListMode to true and track ShowList true', () => {
      component['isLayoutListMode'] = false;
      component.setListLayout();
      expect(component['isLayoutListMode']).toBe(true);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        { ShowList: true }
      );
    });
  });

  describe('setGridLayout', () => {
    it('should set isLayoutListMode to false and track ShowList false', () => {
      component['isLayoutListMode'] = true;
      component.setGridLayout();
      expect(component['isLayoutListMode']).toBe(false);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        { ShowList: false }
      );
    });
  });

  describe('onRatingChanged', () => {
    it('should track "Auto" when rating is -1', () => {
      component.onRatingChanged(-1);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        { SelectedRating: 'Auto' }
      );
    });

    it('should track rating string when rating is not -1', () => {
      component.onRatingChanged(25);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        { SelectedRating: '25 A' }
      );
    });
  });

  describe('NgModel rating two-way binding', () => {

    beforeEach(() => {
      component.isInputEnabledSignal = signal(true);
      component.categoryFilterOpts = { options: [] };
      component.manufacturerFilterOpts = { options: [] };
      component.familyFilterOpts = { options: [] };
      component.typeFilterOpts = { options: [] };
      component.protectionFilterOpts = { options: [] };
    });

    describe('selectionItems', () => {
      const isLayoutListModeCases = [
        { desc: 'list layout', isLayoutListMode: true },
        { desc: 'tiles layout', isLayoutListMode: false },
      ];

      beforeEach(() => {
        component.currentlySelectedDevice = undefined;
        component.totalItems = 1;
        component.selectionItems = [
          { deviceData: { ...baseDeviceData }, rating: -1, ratings: [-1, 6, 10, 16] } as SelectionDevice
        ];
      });

      it.each(isLayoutListModeCases)(
        'should reflect selectionItems[0].rating in the view when rating is updated ',
        ({ isLayoutListMode }) => {
          // Arrange
          component.isLayoutListMode = isLayoutListMode;
          component.selectionItems![0].rating = 10;
          fixture.detectChanges();

          // Act
          const ngModelDir = fixture.debugElement
            .queryAll(By.directive(NgModel))[0]
            .injector.get(NgModel);

          // Assert
          expect(ngModelDir.model).toBe(10);
        }
      );

      it.each(isLayoutListModeCases)(
        'should update selectionItems[0].rating when a new rating is selected in the view',
        ({ isLayoutListMode }) => {
          // Arrange
          component.isLayoutListMode = isLayoutListMode;
          fixture.detectChanges();
          const ngModelDir = fixture.debugElement
            .queryAll(By.directive(NgModel))[0]
            .injector.get(NgModel);

          // Act
          ngModelDir.update.emit(16);
          fixture.detectChanges();

          // Assert
          expect(component.selectionItems![0].rating).toBe(16);
        }
      );

    });

    describe('currentlySelectedDevice', () => {
      const isLayoutListModeCases = [
        { desc: 'should reflect currentlySelectedDevice.rating in the view when isLayoutListMode is true', isLayoutListMode: true },
        { desc: 'should reflect currentlySelectedDevice.rating in the view when isLayoutListMode is false', isLayoutListMode: false },
      ];

      beforeEach(() => {
        component.currentlySelectedDevice = {
          deviceData: { ...baseDeviceData },
          rating: 6,
          ratings: [...baseDeviceData.ratings]
        } as SelectionDevice;
        component.totalItems = 0;
        component.selectionItems = [];
        fixture.detectChanges();
      });

      it.each(isLayoutListModeCases)('$desc', ({ isLayoutListMode }) => {
        // Arrange
        component.isLayoutListMode = isLayoutListMode;
        component.currentlySelectedDevice = {
          deviceData: { ...baseDeviceData },
          rating: 42,
          ratings: [...baseDeviceData.ratings]
        } as SelectionDevice;
        fixture.detectChanges();

        // Act
        const ngModelDir = fixture.debugElement
          .queryAll(By.directive(NgModel))[0]
          .injector.get(NgModel);

        // Assert
        expect(ngModelDir.model).toBe(42);
      });

      it('should reflect model change in the view when currentlySelectedDevice.rating is updated', () => {
        // Arrange
        component.currentlySelectedDevice!.rating = 15;
        fixture.detectChanges();

        // Act
        const ngModelDir = fixture.debugElement
          .queryAll(By.directive(NgModel))[0]
          .injector.get(NgModel);

        // Assert
        expect(ngModelDir.model).toBe(15);
      });

      it('should update currentlySelectedDevice.rating when a new rating is selected in the view', () => {
        // Arrange
        const ngModelDir = fixture.debugElement
          .queryAll(By.directive(NgModel))[0]
          .injector.get(NgModel);

        // Act
        ngModelDir.update.emit(42);
        fixture.detectChanges();

        // Assert
        expect(component.currentlySelectedDevice!.rating).toBe(42);
      });

    });

  });
});
