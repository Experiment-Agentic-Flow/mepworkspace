import { HttpClientModule } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LabEqRateTableDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TitleBarService, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FocusHelper, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { LabEqRateTable } from '../labeqratetable-viewrec-manager';
import { LabEqRateTableInfoComponent } from './labeq-rate-table-info-component';

describe('LabEqRateTableInfoComponent', () => {
  let component: LabEqRateTableInfoComponent;
  let fixture: ComponentFixture<LabEqRateTableInfoComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [
        UtilsCommonModule,
        UiCommonModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        LabEqRateTableInfoComponent
      ],
      providers: [
        { provide: Store },
        provideZoneChangeDetection()
      ],
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LabEqRateTableInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    let allLabEqRateTableDtos: LabEqRateTableDto[] = [];

    //All LabEqRateTable
    let labEqRateTableDto = new LabEqRateTableDto();
    labEqRateTableDto.id = "1";
    labEqRateTableDto.name = "Test 1";
    allLabEqRateTableDtos.push(labEqRateTableDto);

    labEqRateTableDto = new LabEqRateTableDto();
    labEqRateTableDto.id = "2";
    labEqRateTableDto.name = "Test 2";
    allLabEqRateTableDtos.push(labEqRateTableDto);

    component.id = "rate-table";
    component.allLabEqRateTableData = allLabEqRateTableDtos;
    component.labEqRateTable = new LabEqRateTable(allLabEqRateTableDtos[0], "", LabEqType.Labor);
    component.labEqRateTable.multiplier = 2;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should initialize the text input and currency when initialized', () => {
      component.ngOnInit();
      expect(component.rateTableNameLogic.value).toEqual(component.labEqRateTable.name);
      expect(component.multiplierLogic.value).toEqual(component.labEqRateTable.multiplier.toString());
      expect(component.labEqRateTable).toBeDefined();
      expect(component.labEqRateTable.currency).toEqual(component.currencyLogic.value);
      expect(component.labEqRateTable.notes).toBeDefined();
    });
  });

  describe('rateTableNameLogic', () => {
    it('should validate empty name', () => {
      component.rateTableNameLogic.value = "";
      component.rateTableNameLogic.validateBlur();
      expect(component.rateTableNameLogic.errorCode).toEqual("fieldIsRequired");
    });
  });

  describe('changeRateTableName', () => {
    it('should update the rate table name and duplicate error state when the name changes', () => {
      component.rateTableNameLogic.value = "  new name";
      component.changeRateTableName();
      expect(component.labEqRateTable.name).toBe("new name");
      component.allLabEqRateTableData = [new LabEqRateTableDto(), new LabEqRateTableDto()];
      component.allLabEqRateTableData[0].name = "new name";
      component.allLabEqRateTableData[0].id = component.labEqRateTable.id;
      component.allLabEqRateTableData[1].name = "1st";
      component.allLabEqRateTableData[1].id = "12345";

      component.rateTableNameLogic.value = "1st";
      component.changeRateTableName();
      expect(component.rateTableNameLogic.errorCode).toEqual("nameAlreadyExists2");

      component.rateTableNameLogic.value = "name 1";
      component.rateTableNameLogic.errorCode = "nameAlreadyExists2";
      component.changeRateTableName();
      expect(component.labEqRateTable.name).toBe("name 1");
      expect(component.rateTableNameLogic.errorCode).toEqual("");

    });

    it('should update the title bar and last modified timestamp when the name changes', () => {
      component.rateTableNameLogic.value = "  new name";
      let titleBarService = TestBed.inject(TitleBarService);
      let spy = jest.spyOn(titleBarService, "updateTitleBarItemName");
      component.changeRateTableName();

      expect(component.labEqRateTable.name).toBe("new name");
      // TODO fix: Random failure
      // Error: Expected Date(Wed Mar 01 2023 12:34:23 GMT+0530 (India Standard Time)) to equal Date(Wed Mar 01 2023 12:34:23 GMT+0530 (India Standard Time)).
      //expect(component.labEqRateTable.labEqRateTableDto.lastModified).toEqual(new Date());
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('beginEditRateTableName', () => {
    it('should request focus when beginning to edit the rate table name', () => {
      let setFocusSpy = jest.spyOn(component["focusHelper"], "setFocusOnPendingId");
      let requestFocusSpy = jest.spyOn(component["focusHelper"], "requestFocusAndSelectOnId");
      component.beginEditRateTableName();

      expect(requestFocusSpy).toHaveBeenCalledWith(component.rateTableNameInputId);
      expect(setFocusSpy).toHaveBeenCalled();

    });
  });

  describe('onRateTableMultiplierChange', () => {
    it('should emit the updated model when the multiplier changes', () => {
      let spy = jest.spyOn(component.updateEmitter, "emit");
      component.multiplierLogic.setInitialValue("10");
      component.onRateTableMultiplierChange();

      expect(component.labEqRateTable.multiplier).toEqual(10);
      expect(spy).toHaveBeenCalled();
    });
  });
});
