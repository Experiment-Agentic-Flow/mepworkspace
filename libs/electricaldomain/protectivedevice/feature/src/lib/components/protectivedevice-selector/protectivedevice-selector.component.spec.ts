import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { FilterDictionary, PdSelectorAction } from '../../../../../data-access/src/lib/+state/protectivedevice.models';
import { ProtectivedeviceSelectorComponent } from './protectivedevice-selector.component';

describe('ProtectivedeviceSelectorComponent', () => {
  let component: ProtectivedeviceSelectorComponent;
  let fixture: ComponentFixture<ProtectivedeviceSelectorComponent>;
  let protectivedeviceFacadeStub: ProtectivedeviceFacade;

  function createComponent() {
    fixture = TestBed.createComponent(ProtectivedeviceSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    protectivedeviceFacadeStub = MockService(ProtectivedeviceFacade);
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceSelectorComponent, BrowserAnimationsModule, RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
      providers: [{ provide: ProtectivedeviceFacade, protectivedeviceFacadeStub }, provideMockStore()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceSelectorComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should updateFilters', () => {
    let familiesByManufacturer = {} as FilterDictionary;
    familiesByManufacturer["1st manufacturer option"] = ["1st family option", "2nd family option"];
    familiesByManufacturer["2nd manufacturer option"] = ["2nd family option"];
    familiesByManufacturer["3rd manufacturer option"] = ["3rd family option"];

    let typesByFamily = {} as FilterDictionary;
    typesByFamily["1st family option"] = ["1st type option", "2nd type option"];
    typesByFamily["2nd family option"] = ["2nd type option"];
    typesByFamily["3rd family option"] = ["3rd type option"];

    let protectionsByType = {} as FilterDictionary;
    protectionsByType["1st type option"] = ["1st protection option", "2nd protection option"];
    protectionsByType["2nd type option"] = ["2nd protection option"];
    protectionsByType["3rd type option"] = ["3rd protection option"];

    let getFilteredResponse = {
      pageIndex: 0,
      totalItems: 0,
      items: [],
      options: {
        categories: [
          "1st category option",
          "2nd category option",
          "3rd category option"
        ],
        manufacturers: [
          "1st manufacturer option",
          "2nd manufacturer option",
          "3rd manufacturer option"
        ],
        families: [
          "1st family option",
          "2nd family option",
          "3rd family option"
        ],
        types: [
          "1st type option",
          "2nd type option",
          "3rd type option"
        ],
        protections: [
          "1st protection option",
          "2nd protection option",
          "3rd protection option"
        ],
        familiesByManufacturer: familiesByManufacturer,
        typesByFamily: typesByFamily,
        protectionsByType: protectionsByType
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

    //
    // FilterDictionary
    //
    expect(component.familiesByManufacturer).toBe(familiesByManufacturer);
    expect(component.typesByFamily).toBe(typesByFamily);
    expect(component.protectionsByType).toBe(protectionsByType);
  });

  it('should updateFilter', () => {
    let selectedOpts = [
      "1st option",
      "3rd option"
    ];

    let options = [
      "1st option",
      "2nd option",
      "3rd option"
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
    component.familiesByManufacturer = {} as FilterDictionary;
    component.selectedManufacturerOpts = [];
    component.typeFilterOpts = { options: [] };
    component.typesByFamily = {} as FilterDictionary;
    component.selectedFamilyOpts = [];
    component.protectionFilterOpts = { options: [] };
    component.protectionsByType = {} as FilterDictionary;
    component.selectedTypeOpts = [];

    let manufacturerFilterOpts = {
      options: [
        { displayValue: "display 1st manufacturer option", isSelected: true, value: "1st manufacturer option" },
        { displayValue: "display 2nd manufacturer option", isSelected: false, value: "2nd manufacturer option" },
        { displayValue: "display 3rd manufacturer option", isSelected: true, value: "3rd manufacturer option" }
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
    component.typesByFamily = {} as FilterDictionary;
    component.selectedFamilyOpts = [];
    component.protectionFilterOpts = { options: [] };
    component.protectionsByType = {} as FilterDictionary;
    component.selectedTypeOpts = [];

    let familyFilterOpts = {
      options: [
        { displayValue: "display 1st family option", isSelected: true, value: "1st family option" },
        { displayValue: "display 2nd family option", isSelected: false, value: "2nd family option" },
        { displayValue: "display 3rd family option", isSelected: true, value: "3rd family option" }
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
    component.protectionsByType = {} as FilterDictionary;
    component.selectedTypeOpts = [];

    let typeFilterOpts = {
      options: [
        { displayValue: "display 1st type option", isSelected: true, value: "1st type option" },
        { displayValue: "display 2nd type option", isSelected: false, value: "2nd type option" },
        { displayValue: "display 3rd type option", isSelected: true, value: "3rd type option" }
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
        { displayValue: "display 1st protection option", isSelected: true, value: "1st protection option" },
        { displayValue: "display 2nd protection option", isSelected: false, value: "2nd protection option" },
        { displayValue: "display 3rd protection option", isSelected: true, value: "3rd protection option" }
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
        { displayValue: "display 1st option", isSelected: true, value: "1st option" },
        { displayValue: "display 2nd option", isSelected: false, value: "2nd option" },
        { displayValue: "display 3rd option", isSelected: true, value: "3rd option" }
      ]
    };
    let selectedOpts = component.updateSelectedOptions(filterOpts);

    expect(selectedOpts.length).toBe(2);

    expect(selectedOpts[0]).toBe("1st option");
    expect(selectedOpts[1]).toBe("3rd option");
  });

  it('should getKeyByContainsInValue', () => {
    let familiesByManufacturer = {} as FilterDictionary;
    familiesByManufacturer["1st manufacturer option"] = ["1st family option"];
    familiesByManufacturer["2nd manufacturer option"] = ["2nd family option"];
    familiesByManufacturer["3rd manufacturer option"] = ["3rd family option"];

    let key = component.getKeyByContainsInValue(familiesByManufacturer, "2nd family option");

    expect(key).not.toBeUndefined;
    expect(key).toBe("2nd manufacturer option");
  });

  it('should updateSelectedOptionsWithKey', () => {
    let familyFilterOpts = {
      options: [
        { displayValue: "display 1st family option", isSelected: true, value: "1st family option" },
        { displayValue: "display 2nd family option", isSelected: true, value: "2nd family option" },
        { displayValue: "display 3rd family option", isSelected: true, value: "3rd family option" }
      ]
    };

    let familiesByManufacturer = {} as FilterDictionary;
    familiesByManufacturer["1st manufacturer option"] = ["1st family option"];
    familiesByManufacturer["2nd manufacturer option"] = ["2nd family option"];
    familiesByManufacturer["3rd manufacturer option"] = ["3rd family option"];

    let selectedManufacturerOpts = [
      "1st manufacturer option",
      "3rd manufacturer option"
    ];

    let selectedFamilyOpts = component.updateSelectedOptionsWithKey(familyFilterOpts, familiesByManufacturer, selectedManufacturerOpts);

    expect(selectedFamilyOpts.length).toBe(2);

    expect(selectedFamilyOpts[0]).toBe("1st family option");
    expect(selectedFamilyOpts[1]).toBe("3rd family option");
  });
});