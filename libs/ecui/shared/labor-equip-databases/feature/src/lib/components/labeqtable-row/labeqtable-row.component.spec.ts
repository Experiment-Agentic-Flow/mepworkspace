import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { LabEqTableRowComponent } from './labeqtable-row.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { Store, StoreModule } from '@ngrx/store';
import { LabEqDbTablesComponent } from '../../containers/labeqdbtables/labeqdbtables.component';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { LabEqDbsFacade, LabEqTradesFacade, LaborEquipTradesConfig, LabEqDbService, LabEqTradeDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { Component, ElementRef, Input } from '@angular/core';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';

@Component({    selector: 'mat-icon',    template: '<span></span>'})
class MockMatIconComponent {    @Input() svgIcon: any;    @Input() fontSet: any;    @Input() fontIcon: any;}

describe('LabEqTableRowComponent', () => {
  let component: LabEqTableRowComponent;
  let fixture: ComponentFixture<LabEqTableRowComponent>;
  let LabEqDbService: LabEqDbService;

  beforeEach(async(() => {

    const labEqTradesFacadeStub = <any>{
      get allLabEqTrades$() {
        return of([]);
      },
      get loaded$() {
        return of(true);
      },
      get error$() {
        return of({});
      },           
      get restoredLabEqTrades$() {
        return of(undefined);
      },
      get deletedLabEqTrades$() {
        return of(undefined);
      },
      get duplicatedLabEqTradesId$() {
        return of(undefined);
      },
      get updateError$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getCreated$() {
        return of(undefined);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get getDuplicatedLabEqTrades$() {
        return of(undefined);
      },
      get restoredLabEqTradeId$() {
        return of(undefined);
      },
      createLabEqTrade: (LabEqTrade: LabEqTradeDto) => {},      
      updateLabEqTrade: () => {},
      loadAllLabEqTrades: (databaseId: string) => {},
      clearDeletedLabEqTrade: () => {},
      clearRestoredLabEqTrade: () => {},
      clearLabEqTrade: () => {},
      deleteLabEqTrade: () => {},
      duplicateLabEqTrade: () => {},
      restoreLabEqTrade: () => {},
      clearDuplicatedLabEqTrade: () => {},
      clearCreatedLabEqTrades: () => {}
    };

    const labEqDbFacadeStub = <any>{
      get allLabEqDbs$() {
        return of([]);
      },
      get createdId$() {
        return of([]);
      },
      get error$() {
        return of([]);
      },
      get updateError$() {
        return of([]);
      },
      get duplicatedLabEqDbId$() {
        return of([]);
      },
      loadAllLabEqDbs(labEqType: LabEqType) {},
      createLabEqDb: () => {},
      updateLabEqDb: () => {},
      clearLabEqDbUpdateError: () => {},
      deleteLabEqDb: () => {},
      duplicateLabEqDb: () => {},
      restoreLabEqDb: () => {},
      hardDeleteLabEqDb: () => {}
    };

    const LabEqDbServiceStub = <any>{
      getExisitingLabEqDbData() {
        return of([]);
      }
    };

    TestBed.configureTestingModule({
      declarations: [LabEqTableRowComponent, LabEqDbTablesComponent, FormatDatePipe],
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: LabEqDbsFacade, useFactory: () => labEqDbFacadeStub },
        { provide: LabEqTradesFacade, useFactory: () => labEqTradesFacadeStub },
        { provide: LaborEquipTradesConfig, useValue: { laborEquipTradesURI: 'http://localhost:49792/labeqtrade' } },
        { provide: LabEqDbService, useFactory: () => LabEqDbServiceStub }
      ]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LabEqTableRowComponent);
    component = fixture.componentInstance;

    let trade = new LabEqTradeDto();
    trade.id = '1';
    trade.code = 'carp';
    trade.name = 'To some, a carp is just a carp';

    component.item = trade;
    component.id = "trade-row-0"

    // TODO: transloco

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should onFocus', () => {
    const emit = spyOn(component.rowSelected, "emit");
    const event = new Event("focus", {});
    //const div = document.getElementById("trade-row-0");
    //div.focus();
    component.onFocus(event);
    fixture.detectChanges();
    expect(emit).toHaveBeenCalled();
  });

  it('should onClick', () => {
    const emit = spyOn(component.rowSelected, "emit");
    const event = new MouseEvent("click", {});
    component.onClick(event);
    expect(emit).toHaveBeenCalled();
  });

  it('should onDoubleClick', () => {
    const emit = spyOn(component.doubleClicked, "emit");
    const event = new MouseEvent("dblclick", {});
    component.onDoubleClick(event);
    expect(emit).toHaveBeenCalled();
  });

});
