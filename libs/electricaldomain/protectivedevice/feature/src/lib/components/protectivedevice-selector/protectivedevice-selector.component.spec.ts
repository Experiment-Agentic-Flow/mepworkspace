import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { AptrinsicService } from '../../../../../../../shared/platform/gainsight/util/src';
import { languageEnglish } from '../../../../../../common/data-access/src/lib/common.constants';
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

jest.mock('../../../../../../../shared/platform/gainsight/util/src', () => ({
    AptrinsicService: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('ProtectivedeviceSelectorComponent', () => {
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
    aptrinsicService = {
        aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceSelectorComponent, BrowserAnimationsModule, RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: [languageEnglish], defaultLang: languageEnglish }
        })],
      providers: [{ provide: ProtectivedeviceFacade, protectivedeviceFacadeStub },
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

  it('should select', () => {
    navigationService.action = NavigationServiceAction.Cancel;

    let selectionDevice = {
      deviceData: {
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
      },
      rating: 42,
    } as SelectionDevice;

    component.select(selectionDevice);

    console.log("navigationService.action: " + navigationService.action);
    expect(navigationService.action).toBe(NavigationServiceAction.Select);
    expect(navigationService.deviceDataId).toBe(selectionDevice.deviceData.id);
    expect(navigationService.isAutoRating).toBe(false);
    expect(navigationService.rating).toBe(selectionDevice.rating);

    selectionDevice.rating = -1;
    component.select(selectionDevice);

    expect(navigationService.isAutoRating).toBe(true);
    expect(navigationService.rating).toBe(selectionDevice.rating);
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
      deviceData: {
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
      },
      rating: 42,
      ratings: [6, 10, 15, 42]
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
      deviceData: {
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
      },
      rating: 42,
      ratings: [6, 10, 15, 42]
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
});