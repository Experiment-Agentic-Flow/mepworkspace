import { initTestScheduler } from "jasmine-marbles";
import { BaseRateColumn, CrewMember, LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType, MockLabEqCrewDto, MockLabEqDbDto, MockLabEqRateTableDto, MockLabEqRateTableMemberDto, MockLabEqTradeDto } from "../../../../../data-access/src";

export class ChooseCrewState {
    labEqType: LabEqType;
    databases: LabEqDbDto[];
    trades: LabEqTradeDto[];
    rateTables: LabEqRateTableDto[];
    rateTableColumns: BaseRateColumn[];
    rateTableMembers: LabEqRateTableMemberDto[];
    crews: LabEqCrewDto[];

    selectedDatabase: LabEqDbDto;
    selectedCrew: LabEqCrewDto;
    selectedRateTable: LabEqRateTableDto;
    selectedColumn: BaseRateColumn;

    crewMemberRows: CrewMemberRow[];

    compositeRate: number;
    crewRate: number;
    crewQuantity: number;

    init(crewCode: string = "", databaseName: string = "", rateTableName: string = "", rateTableColumnName: string = "") {
        if (databaseName && this.databases) {
            this.selectedDatabase = this.databases.find(d => d.name === databaseName);
            this.setSelectedDatabase(this.selectedDatabase);
        } //else, the previously selected database will remain

        if (rateTableName && this.rateTables) {
            const rateTable = this.rateTables.find(t => t.name === rateTableName);
            this.setSelectedRateTable(rateTable);
        } //else, the previously selected rate table will remain

        if (rateTableColumnName && this.selectedRateTable && this.selectedRateTable.baseRateColumns) {
            const column = this.selectedRateTable.baseRateColumns.find(c => c.name === rateTableColumnName);
            this.setSelectedColumn(column);
        } //else, the previously selected rate table column will remain
        
        if (crewCode && this.crews) {
            const crew = this.crews.find(c => c.code === crewCode);
            this.setSelectedCrew(crew);
        } else {
            this.setSelectedCrew(undefined);
        }
    }

    calculate() {
        this.crewRate = 0;
        this.compositeRate = 0;
        this.crewQuantity = 0;
        this.crewMemberRows = [];

        if (this.selectedCrew) {
            this.selectedCrew.crewMembers.forEach(crewMember => {
                const crewMemberRow = new CrewMemberRow();
                this.crewMemberRows.push(crewMemberRow);

                crewMemberRow.trade = this.trades.find(t => t.id === crewMember.tradeId);
                crewMemberRow.quantity = crewMember.quantity;

                if (this.selectedRateTable && this.selectedColumn && this.rateTableMembers && this.rateTableMembers.length) {
                    const columnIndex = this.selectedRateTable.baseRateColumns.findIndex(c => c.name === this.selectedColumn.name);
                    const rateTableMember = this.rateTableMembers.find(m => m.tradeId === crewMember.tradeId);
                    crewMemberRow.tradeRate = rateTableMember && columnIndex >= 0 ? rateTableMember.baseRates[columnIndex].totalRate : 0;
                    crewMemberRow.totalRate = crewMemberRow.tradeRate * crewMember.quantity;
                }

                this.crewRate += crewMemberRow.totalRate;
                this.crewQuantity += crewMemberRow.quantity;
            });

            if (this.crewQuantity)
                this.compositeRate = this.crewRate / this.crewQuantity;

            this.crewRate = Math.round(this.crewRate * 100) / 100;
            this.compositeRate = Math.round(this.compositeRate * 100) / 100;

            // crew grand total row
            const crewMemberRow = new CrewMemberRow();
            crewMemberRow.quantity = this.crewQuantity;
            crewMemberRow.tradeRate = this.compositeRate;
            crewMemberRow.totalRate = this.crewRate;
            this.crewMemberRows.push(crewMemberRow);
        }
    }

    loadMockData() {
        this.labEqType = LabEqType.Labor;
        this.selectedCrew = undefined;
        this.selectedRateTable = undefined;
        this.selectedColumn = undefined;

        this.databases = MockLabEqDbDto.getMockDbs().filter(db => db.type == this.labEqType);
        if (this.databases.length)
            this.selectedDatabase = this.databases[0];

        this.trades = MockLabEqTradeDto.getMockTrades().filter(trade => trade.databaseId === this.selectedDatabase.id);

        this.crews = MockLabEqCrewDto.getMockCrews().filter(crew => crew.databaseId === this.selectedDatabase.id);
        if (this.crews.length)
            this.selectedCrew = this.crews[0];

        this.rateTables = MockLabEqRateTableDto.getMockRateTables().filter(rateTable => rateTable.databaseId === this.selectedDatabase.id);
        if (this.rateTables.length)
            this.selectedRateTable = this.rateTables[0];

        this.rateTableMembers = MockLabEqRateTableMemberDto.getMockRateTableMembers().filter(rtm => rtm.rateTableId == this.selectedRateTable.id);

        if (this.selectedRateTable && this.selectedRateTable.baseRateColumns && this.selectedRateTable.baseRateColumns.length)
            this.selectedColumn = this.selectedRateTable.baseRateColumns[0];

        this.calculate();
    }

    setSelectedDatabase(database: LabEqDbDto) {
        this.selectedDatabase = database;
        this.trades = undefined;
        this.crews = undefined;
        this.rateTables = undefined;
        this.rateTableMembers = undefined;

        if (database) {
            this.trades = MockLabEqTradeDto.getMockTrades().filter(trade => trade.databaseId === this.selectedDatabase.id);
            this.crews = MockLabEqCrewDto.getMockCrews().filter(crew => crew.databaseId === this.selectedDatabase.id);
            this.rateTables = MockLabEqRateTableDto.getMockRateTables().filter(rateTable => rateTable.databaseId === this.selectedDatabase.id);
        }

        if (this.selectedCrew) {
            //see if the selected crew is in the new database
            const foundCrew = this.crews.find(crew => crew.code === this.selectedCrew.code);
            if (foundCrew) {
                this.selectedCrew = foundCrew;
            } else {
                this.selectedCrew = undefined;
            }
        }

        if (this.selectedRateTable && this.rateTables) {
            //see if the selected rate table and column is in the new database
            const foundRateTable = this.rateTables.find(table => table.name === this.selectedRateTable.name);
            if (foundRateTable && foundRateTable.baseRateColumns) {
                if (this.selectedColumn) {
                    const foundColumn = foundRateTable.baseRateColumns.find(col => col.name === this.selectedColumn.name);
                    if (foundColumn) {
                        this.selectedColumn = foundColumn;
                    } else {
                        this.selectedColumn = undefined;
                    }
                }

                this.selectedRateTable = foundRateTable;
                this.rateTableColumns = this.selectedRateTable.baseRateColumns;
            } else {
                this.selectedRateTable = undefined;
                this.rateTableColumns = undefined;
                this.selectedColumn = undefined;
            }
        }

        this.calculate();
    }

    setSelectedCrew(crew: LabEqCrewDto) {
        this.selectedCrew = crew;

        this.calculate();
    }

    setSelectedRateTable(rateTable: LabEqRateTableDto) {
        this.selectedRateTable = rateTable;

        if (this.selectedRateTable) {
            this.rateTableMembers = MockLabEqRateTableMemberDto.getMockRateTableMembers().filter(rtm => rtm.rateTableId == this.selectedRateTable.id);
            this.rateTableColumns = this.selectedRateTable.baseRateColumns;
        } else {
            this.rateTableMembers = undefined;
            this.rateTableColumns = undefined;
        }

        //see if the selected rate table column is in the new rate table
        if (this.selectedRateTable && this.selectedColumn && this.selectedRateTable.baseRateColumns) {
            const foundColumn = this.selectedRateTable.baseRateColumns.find(col => col.name === this.selectedColumn.name);
            if (foundColumn) {
                this.selectedColumn = foundColumn;
            } else {
                this.selectedColumn = undefined;
            }
        } else {
            this.selectedColumn = undefined;
        }

        this.calculate();
    }

    setSelectedColumn(column: BaseRateColumn) {
        this.selectedColumn = column;

        this.calculate();
    }
}

export class CrewMemberRow {
    trade: LabEqTradeDto;
    quantity: number = 0;
    tradeRate: number = 0;
    totalRate: number = 0;
}
