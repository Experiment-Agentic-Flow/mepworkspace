import { GridCellType, UserAppSettingManager } from "@hcworkspace/ecui/ui-common";
import { waitForAsync, ComponentFixture, TestBed, tick, fakeAsync } from "@angular/core/testing";
import { ItemLookupTableComponent } from "./item-lookup-table.component";
import { RouterTestingModule } from "@angular/router/testing";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import {
  SnackbarService,
  TextInputComponent,
  PrimaryButtonComponent,
  SpinnerComponent,
  BsComponentModalComponent,
  IconButtonComponent,
  KeyboardEventKey,
  CustomCheckBoxComponent,
  UiCommonModule,
} from "@hcworkspace/ecui/ui-common";
import { UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { WjContextMenu, WjMenu } from '@mescius/wijmo.angular2.input';
import { WjFlexGrid, WjFlexGridCellTemplate, WjFlexGridColumn } from '@mescius/wijmo.angular2.grid';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
import { FeatureFlagsApi } from "@hcworkspace/shared/feature-flags/api";
import { TwineSpreadsheetModule } from "@hcworkspace/ecui/shared/spreadsheet/feature";
import { StateService } from "../../../application-services/state.service";
import { ItemLookupTable } from "./item-lookup-table";
import { AssemblyMember } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { Variable, VariableChoice } from "@hcworkspace/ecui/shared/formulas/model";

describe(ItemLookupTableComponent.name, () => {
  let component: ItemLookupTableComponent;
  let fixture: ComponentFixture<ItemLookupTableComponent>;
  const variable1 = new Variable("id1", "twoChoices", "ft", [new VariableChoice(), new VariableChoice()]);
  const variable2 = new Variable("id2", "threeChoices", "ft", [new VariableChoice(), new VariableChoice(), new VariableChoice()]);
  const variable3 = new Variable("id3", "zeroChoices", "ft");

  beforeEach(async() => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { } });
      },
      saveUserSettings: (settings: any) => {},
      updateUserSettings: (propertyPath: string, data: any) => {}
    };

    UserAppSettingManager

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {}
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    const featureFlagsApiStub = {
      get featureFlagData$() { return of({ Twine_LaborRate: true }) },
      get flagsLoaded$() { return of(true) }
    };

    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key) {
        return of();
      },
  
      setSettingByKeys(value, key) {
      },
  
      getSettings() {
        return of({})
      }
    }    
    
    await TestBed.configureTestingModule({
      imports: [

        CustomCheckBoxComponent,
        TextInputComponent, 
        FormatDatePipe,        
        IconButtonComponent, 
        SpinnerComponent, 
        PrimaryButtonComponent, 
        BsComponentModalComponent,
        UtilsCommonModule,
        UiCommonModule,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TwineSpreadsheetModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({})
      ],
      declarations: [
        ItemLookupTableComponent,         
        WjMenu,
        WjContextMenu,
        WjFlexGrid,
        WjFlexGridColumn,
        WjFlexGridCellTemplate,
      ],
      providers: [
        { provide: Store },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },        
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
      ],
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemLookupTableComponent);
    component = fixture.componentInstance;
    component.itemLookupTable = new ItemLookupTable();
    component.assemblyMember = new AssemblyMember();
    component.assemblyMember.lookupVariables = [];
    component.assemblyMember.items = [];
    component.variables = [variable1, variable2, variable3];

    fixture.detectChanges();
  });

  describe('create', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component.variablesLabel).toEqual("costLibrary.createAssembly.itemLookupTable.variablesLabel");
      expect(component.variablesPlaceholder).toEqual("costLibrary.createAssembly.itemLookupTable.variablesPlaceholder");
    });
  });
  
  describe('ngAfterViewChecked', () => {
    it('should ngAfterViewChecked', () => {
      const spy = jest.spyOn(component.focusHelper, "setFocusOnPendingId");
      component.ngAfterViewChecked();
      expect(spy).toHaveBeenCalled();      
    });
  });

  describe('ngOnDestroy', () => {
    it('should ngOnDestroy', () => {
      const spy = jest.spyOn(component.translationLanguageChanged, "destroy");
      component.ngOnDestroy();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should ngAfterViewChecked', () => {
      component.ngAfterViewChecked();
    });
  });

  describe('ngOnChanges', () => {
    it('should ngOnChanges', () => {
      component.assemblyMember.lookupVariables = [variable1.name];
      component.ngOnChanges({});
      expect(component.specificationVariablesCheckedItemIds.length).toBe(1);
      expect(component.specificationVariablesCheckedItemIds[0]).toEqual("twoChoices");

      expect(component.specificationVariablesSource.length).toBe(2);
      expect(component.specificationVariablesSource[0].id).toEqual("twoChoices");
      expect(component.specificationVariablesSource[1].id).toEqual("threeChoices");
    });
  });

  describe('onSpecificationVariablesChanged', () => {
    it('should check off via onSpecificationVariablesChanged', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = [variable1.name, variable2.name];
      component.itemLookupTable.variables = [variable1, variable2];

      component.specificationVariablesCheckedItemIds = [variable1.name];
      component.onSpecificationVariablesChanged();

      expect(component.assemblyMember.lookupVariables.length).toEqual(1);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);

      expect(spy).toHaveBeenCalled();
    });

    it('should check on onSpecificationVariablesChanged', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = [variable1.name];
      component.itemLookupTable.variables = [variable1];

      component.specificationVariablesCheckedItemIds = [variable1.name, variable2.name];
      component.onSpecificationVariablesChanged();

      expect(component.assemblyMember.lookupVariables.length).toEqual(2);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);
      expect(component.assemblyMember.lookupVariables[1]).toEqual(variable2.name);

      expect(spy).toHaveBeenCalled();      
    });
  });
});
