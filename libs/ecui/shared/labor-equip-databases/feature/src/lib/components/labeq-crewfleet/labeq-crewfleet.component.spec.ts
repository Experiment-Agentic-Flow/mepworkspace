import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { BreadcrumbItem, ISearchType, MoreKeys, NameSearchProvider, NameSearchType, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, SuggestionSelection, UiCommonModule, ViewColumnInfo } from "@hcworkspace/ecui/ui-common";
import { FieldPath, UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { BaseRateColumn, CrewMember, LabEqCrewDto, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, MemberBaseRate, MockLabEqCrewDto, MockLabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { LabEqCrewFleetComponent, LabEqCrewMemberRow } from "./labeq-crewfleet.component";
import { TradePieceListCheckBox, TradePieceListCheckBoxChange } from "../../containers/tradepiecelist-sidepanel/tradepiecelist-sidepanel.component";


describe(LabEqCrewFleetComponent.name, () => {
    let component: LabEqCrewFleetComponent;
    let fixture: ComponentFixture<LabEqCrewFleetComponent>;
    let trades: LabEqTradeDto[];
    let crews: LabEqCrewDto[];
    let member1 = new CrewMember();
    let member2 = new CrewMember();
    
    const snackBarServiceStub = <any>{
        show() { },
        clearEntry() { }
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [
              LabEqCrewFleetComponent,
            ],
            imports: [
                UtilsCommonModule,
                UiCommonModule,
                FormsModule,
                HttpClientModule,
                TranslocoTestingModule,
                TranslocoLocaleModule.forRoot(),
                StoreModule.forRoot({})
            ],
            providers: [
                {
                    provide: TRANSLOCO_CONFIG,
                    useValue: {
                        prodMode: true,
                        missingHandler: { logMissingKey: false },
                    },
                },
                { provide: SnackbarService, useFactory: () => snackBarServiceStub },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LabEqCrewFleetComponent);
        component = fixture.componentInstance;
      
        fixture.detectChanges();
        crews = MockLabEqCrewDto.getMockCrews();
        trades = MockLabEqTradeDto.getMockTrades();

        component.tradesOrPieces = trades;

        member1.tradeId = trades[0].id;
        member1.quantity = 10;

        member2.tradeId = trades[1].id;
        member2.quantity = 20;
        component.crewOrFleet = crews[0];

        const snackbarServiceStub = TestBed.inject(SnackbarService);
        const translocoServiceStub = TestBed.inject(TranslocoService);

        fixture.detectChanges();
    });

    it("should create the component", () => {
        expect(component).toBeTruthy();
    });

    describe("onTextEditChanged", () => {
        it("should emit updateCrewFleet", () => {
            const spy = spyOn(component.updateCrewFleet, "emit");
            const eventArg = <any>{
                row: new LabEqCrewMemberRow(member1, trades),
                fieldName: "quantity",
                newValue: "9999"
            };
            component.onTextEditChanged(eventArg);
            expect(spy).toHaveBeenCalled();
        });
    });

    describe("invokeCommandOnRow", () => {
        it("should invokeCommandOnRow", () => {
            const event = { row: undefined, menuItem: "nothing" };
            component.invokeCommandOnRow(event);
            expect(event.row).toBeUndefined();
        });
    });

    describe("addTradeOrPiece", () => {
        it("should addTradeOrPiece and removeTradeOrPiece", () => {
            let tradePieceIsChecked = new TradePieceListCheckBoxChange(trades[0].id, true);
            let tradePieceIsNotChecked = new TradePieceListCheckBoxChange(trades[1].id, false);

            component.onTradeOrPieceChecked(tradePieceIsChecked);
            let row = component.memberRows.firstOrDefault(mr => mr.tradeId === trades[0].id);
            expect(row).toBeInstanceOf(LabEqCrewMemberRow);
            expect(row.member.tradeId).toBe(component.selectedRow.member.tradeId);
            component.onTradeOrPieceChecked(tradePieceIsNotChecked);
            row = component.memberRows.firstOrDefault(mr => mr.tradeId === trades[1].id);
            expect(row).toBeUndefined();

            let memberRow = new LabEqCrewMemberRow(member1, trades);
            let memberRow_1 = new LabEqCrewMemberRow(member2, trades);
            component.memberRows = [memberRow, memberRow_1];

            let row1 = component.memberRows.firstOrDefault(mr => mr.tradeId === trades[1].id);
            component.selectedRow = row1;            
            expect( component.memberRows[1]).toEqual(component.selectedRow);
            component.onTradeOrPieceChecked(tradePieceIsChecked);;
            expect( component.memberRows[1].member.tradeId).toEqual(trades[0].id);
        });
    });

    describe("onTableKey", () => {
        it("should call stopPropagation", () => {
            const eventArg = <any>{
                ctrlKey: true,
                key: "f",
                stopPropagation() { },
                preventDefault() { }
            };
            const spy = spyOn(eventArg, "stopPropagation");
            component.onTableKeyUp(eventArg);
            component.onTableKeyDown(eventArg);
            expect(spy).toHaveBeenCalled();
        });
    });

    describe("Table", () => {
        it("should call loadLabels", () => {
            const spy = spyOn(component, "loadLabels");
            component.languageChanged();
            expect(spy).toHaveBeenCalled();
        });
    });

    describe("row", () => {

        it("should call code getter", () => {
            let memberRow = new LabEqCrewMemberRow(member1, trades);
            component.memberRows = [memberRow];
            const item = component.memberRows[0];
            item._code = "CLAB";
            expect(item.code).toBe("CLAB");
        });

        it("should call quantity setter", () => {
            let memberRow = new LabEqCrewMemberRow(member1, trades);
            component.memberRows = [memberRow];
            const item = component.memberRows[0];
            item.quantity = 2;
            expect(item.quantity).toBe(2);
        });
    });


    // describe("Trade", () => {
    //     it("should assign next item as selectedId", () => {
    //         const item = component.memberRows[1];
    //         component.removeItemRow(item);
    //         //expect(component.table.selectedId).toBe("item3");
    //     });

    //     it("should assign previous item as selectedId", () => {
    //       const item = component.memberRows[2];
    //       const item2 = component.memberRows[3];
    //       component.removeItemRow(item);
    //         expect(component.selectedRow).toBe(item2);
    //     });
    // });

    // describe("selectedRow", () => {
    //     it("should set selectedRow on RowClick", () => {
    //         const item = component.table.items[1];
    //         const eventArg = <any>{ row: item, textInputFieldName: "name" };

    //         component.onRowClick(eventArg);
    //         expect(component.table.selectedRow).toBe(item);
    //     });

    //     it("should set selectedRow on onRowDoubleClick", () => {
    //         const item = component.table.items[2];
    //         const eventArg = <any>{ row: item };

    //         component.onRowDoubleClick(eventArg);
    //         expect(component.table.selectedRow).toBe(item);
    //     });


    //     it("should set selectedId as undefined on onNonRowClick", () => {
    //         const item = component.table.items[2];
    //         const eventArg = <any>{ row: item };

    //         component.onNonRowClick();
    //         expect(component.table.selectedId).toBeUndefined();
    //     });
    // });


    it("should v", () => {
        const member = new CrewMember();
        let row = new LabEqCrewMemberRow(member, trades);

        let result = component.validateFieldChange(row, "quantity", "10");
        expect(result.errorCode).toBeFalsy();

        result = component.validateFieldChange(row, "quantity", "A10");
        expect(result.errorCode).toBeTruthy();
    });


    describe("showSnackbar", () => {
        it("should call show of snackbar", () => {
            const snackbarStub = TestBed.inject(SnackbarService);
            const snowSpy = spyOn(snackbarStub, "show");

            component.showSnackbar("message", SnackbarEntryMessageType.Success);
            expect(snowSpy).toHaveBeenCalled();
        });

        it("should call show with data of snackbar", () => {
            const snackbarStub = TestBed.inject(SnackbarService);
            const snowSpy = spyOn(snackbarStub, "show");

            component.showSnackbar("message", SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry, "test data", () => { });
            expect(snowSpy).toHaveBeenCalled();
        });
    });

    describe('initalize data',()=> {
        it('init data', ()=> {
            component.crewOrFleet = crews[0];
            component.tradesOrPieces = trades;
            component.ngOnInit();
            expect(component.crewCodeLogic.value).toBe('CARP');
            expect(component.crewNameLogic.value).toBe('Carpentry');
            expect(component.memberRows.length).toBe(2);            
        });

        it('load breadcrumb data', ()=> {
            const breadcrumb1 = new BreadcrumbItem('test1');
            const breadcrumb2 = new BreadcrumbItem('test2');
            let breadcrumbs:BreadcrumbItem[] = [];
            breadcrumbs.push(breadcrumb1);
            breadcrumbs.push(breadcrumb2);

            component.setBreadcrumbItems = breadcrumbs;
            expect(component.breadCrumb).toBe(component.breadcrumbItems);
            expect(component.breadcrumbItems.length).toBe(2);
        });

        it('on Crew Code Changed', ()=> {
            component.crewCodeLogic.value = 'test';
            const spy = spyOn(component.codeUpdated,'emit');
            component.onCrewCodeChanged();
            expect(spy).toHaveBeenCalledWith('test');
        });

        it('on Crew Name Changed', ()=> {
            component.crewNameLogic.value = 'test';
            const spy = spyOn(component.nameUpdated,'emit');
            component.onCrewNameChanged();
            expect(spy).toHaveBeenCalledWith('test');
        });

        it('on RateTable value Entered', ()=> {
            component.rateTableLogic.value = '';
            component.onRateTableLogicEntered();
            expect(component.rateTableLogic.errorCode).toBe('');
            expect(component.selectedBaseRate).toBe('');

            const rt = new LabEqRateTableDto();
            rt.name = "new";
            rt.baseRateColumns = [new BaseRateColumn()];

            const rateTables = [rt];
            component.rateTableSearchProvider.setItems(rateTables, false);           

            component.rateTableLogic.value = 'test';
            component.onRateTableLogicEntered();
            expect(component.rateTableLogic.errorCode).toBe('noMatchesFound');
            expect(component.selectedBaseRate).toBe('');
        });

        it('on Rate Table Selected', ()=> {
            const rateTables = [{ id: "1", name: "new" }];

            const rt = new LabEqRateTableDto();
            rt.name = "new";
            rt.baseRateColumns = [new BaseRateColumn()];

            let suggest = new SuggestionSelection();
            suggest.suggestion = new NameSearchType(rt);
            component.rateTableSearchProvider.setItems(rateTables, false);

            const spy = spyOn(component.selectedRateTable,'emit');
            component.onRateTableSelected(suggest);
            expect(spy).toHaveBeenCalled();
            expect(component.selectedBaseRate).toBe('');
        });

        it('on baseRate column Selected', () => {
            const baseRate = [{ id: "1", name: "base_1" }];
            let suggest = new SuggestionSelection();
            suggest.suggestion = new NameSearchType(baseRate[0]);
            component.rateTableSearchProvider.setItems(baseRate, false);

            const spy = spyOn(component.selectedRateTable,'emit');
            component.onBaseRateColumnSelected(suggest);
            expect(component.selectedBaseRate).toBe('1');
        });

        it('on Search Text Changed', ()=> {
            component.tradesOrPieces = trades;
            component.ngOnInit();   
            component.onSearchTextChanged('ELEV');
            expect(component.tradesList.length).toBe(1);
        });

        it('validate Crew Name', () => {
            component.crewNameLogic.value = undefined;
            component.validateCrewName();
            expect(component.crewNameLogic.errorCode).toBe('');

            component.crewNameLogic.value = 'test';
            component.validateCrewName();
            expect(component.crewNameLogic.errorCode).toBe('');

            component.crewNameLogic.value = 'The Validation of crew name should not exceed more than 80 characters of the length.'
            component.validateCrewName();
            expect(component.crewNameLogic.errorCode).toBe('fieldMustBeFewerChars');
            expect(component.crewNameLogic.validatorBlur()).toBeFalsy();
        });

        it('validate Crew Code', () => {
            component.crewCodeLogic.value = undefined;
            component.validateCrewCodeKey();
            expect(component.crewCodeLogic.errorCode).toBe('');

            component.crewCodeLogic.value = 'test';
            component.validateCrewCodeKey();
            expect(component.crewCodeLogic.errorCode).toBe('');

            component.crewCodeLogic.value = 'The Validation of crew code should not exceed more than 40 characters of the length.'
            component.validateCrewCodeKey();
            expect(component.crewCodeLogic.errorCode).toBe('fieldMustBeFewerChars');
            expect(component.crewCodeLogic.validatorKey()).toBeFalsy();
        });

        it('validate Crew Code on blur', () => {
            component.crewCodeLogic.value = undefined;
            component.validateCrewCodeBlur();
            expect(component.crewCodeLogic.errorCode).toBe('fieldIsRequired');

            component.crews = crews;
            component.crewOrFleet = crews[0]; 
            component.crewCodeLogic.value = 'test';
            component.crewCodeLogic.dirty = true;
            component.crewCodeLogic.validateBlur();
            expect(component.crewCodeLogic.errorCode).toBe('');

            component.crews = crews;
            component.crewOrFleet = crews[0]; 
            component.crewCodeLogic.value = 'CLAB';
            component.crewCodeLogic.dirty = true;
            component.crewCodeLogic.validateBlur();
            expect(component.crewCodeLogic.errorCode).toBe('codeAlreadyExists2');

            component.crews = crews;
            component.crewOrFleet = crews[0]; 
            component.crewCodeLogic.value = 'CARP';
            component.crewCodeLogic.dirty = true;
            component.crewCodeLogic.validateBlur();
            expect(component.crewCodeLogic.errorCode).toBe('');

            component.crewCodeLogic.value = 'The Validation of crew code should not exceed more than 40 characters of the length.'
            component.validateCrewCodeBlur();
            expect(component.crewCodeLogic.errorCode).toBe('fieldMustBeFewerChars');
            expect(component.crewCodeLogic.validatorBlur()).toBeFalsy();
        });

        it('determine the member rate and total the member rate.', ()=> {
            let memberBaseRate = new MemberBaseRate();
            memberBaseRate.baseRateColumnId = 'baseRate_1';
            memberBaseRate.rates = [1];
            memberBaseRate.totalRate = 24;

            let memberBaseRate_1 = new MemberBaseRate();
            memberBaseRate_1.baseRateColumnId = 'baseRate_2';
            memberBaseRate_1.rates = [1];
            memberBaseRate_1.totalRate = 1;

            let memberBaseRates = [memberBaseRate, memberBaseRate_1];

            let rateTableMember = new LabEqRateTableMemberDto();
            rateTableMember.id = '1';
            rateTableMember.rateTableId = 'rateTable_1';
            rateTableMember.tradeId = 't1';
            rateTableMember.memberBaseRates = memberBaseRates;

            let rateTableMember_1 = new LabEqRateTableMemberDto();
            rateTableMember_1.id = '1';
            rateTableMember_1.rateTableId = 'rateTable_1';
            rateTableMember_1.tradeId = 't2';

            let rateTableMember_2 = new LabEqRateTableMemberDto();
            rateTableMember_2.id = '1';
            rateTableMember_2.rateTableId = 'rateTable_2';
            rateTableMember_2.tradeId = 't3';

            component.rateTableMembers = [rateTableMember, rateTableMember_1, rateTableMember_2];
            component.selectedBaseRate = 'baseRate_1';        
            component.crewOrFleet = crews[0];
            component.tradesOrPieces = trades;
            component.ngOnInit(); 

            expect(component.memberRows[0].tradeId).toBe('t1');                    
            expect(component.memberRows[0].quantity).toBe(2);
            expect(component.memberRows[0].memberRate).toBe(24);
            expect(component.memberRows[0].totalMembersRate).toBe(48);
        });

        it('calculates the total number of crew members, the total crew rate, and the total composite rate', () => {
            let memberBaseRate = new MemberBaseRate();
            memberBaseRate.baseRateColumnId = 'baseRate_1';
            memberBaseRate.rates = [1];
            memberBaseRate.totalRate = 24;

            let memberBaseRate_1 = new MemberBaseRate();
            memberBaseRate_1.baseRateColumnId = 'baseRate_1';
            memberBaseRate_1.rates = [1];
            memberBaseRate_1.totalRate = 1;

            let memberBaseRates = [memberBaseRate, memberBaseRate_1];

            let rateTableMember = new LabEqRateTableMemberDto();
            rateTableMember.id = '1';
            rateTableMember.rateTableId = 'rateTable_1';
            rateTableMember.tradeId = 't1';
            rateTableMember.memberBaseRates = memberBaseRates;

            let rateTableMember_1 = new LabEqRateTableMemberDto();
            rateTableMember_1.id = '1';
            rateTableMember_1.rateTableId = 'rateTable_1';
            rateTableMember_1.tradeId = 't3';
            rateTableMember_1.memberBaseRates = memberBaseRates;

            let rateTableMember_2 = new LabEqRateTableMemberDto();
            rateTableMember_2.id = '1';
            rateTableMember_2.rateTableId = 'rateTable_2';
            rateTableMember_2.tradeId = 't4';

            let rateTableMembers = [rateTableMember, rateTableMember_1, rateTableMember_2];
            let selectedBaseRate = 'baseRate_1';   
            let memberRow = new LabEqCrewMemberRow(crews[0].crewMembers[0], trades, rateTableMembers, selectedBaseRate);
            let memberRow_1 = new LabEqCrewMemberRow(crews[0].crewMembers[1], trades, rateTableMembers, selectedBaseRate);
            component.memberRows = [memberRow, memberRow_1];

            expect(component.statusbarEntryTextGetter({ fieldName: component.prefixCrewMembers + "."  + FieldPath.nameof<LabEqCrewMemberRow>("totalCrewMembers") } as ViewColumnInfo)).toBe('$4');
            expect(component.statusbarEntryTextGetter({ fieldName: component.prefixCrewRate + "."  + FieldPath.nameof<LabEqCrewMemberRow>("totalCrewRate") } as ViewColumnInfo)).toBe('$96');
            expect(component.statusbarEntryTextGetter({ fieldName: component.prefixCompositeRate + "."  + FieldPath.nameof<LabEqCrewMemberRow>("totalCompositeRate") } as ViewColumnInfo)).toBe('$24');           
        });
    })

});