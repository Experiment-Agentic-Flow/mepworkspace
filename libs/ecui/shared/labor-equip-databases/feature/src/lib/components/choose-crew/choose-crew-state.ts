import { initTestScheduler } from "jasmine-marbles";
import { BaseRateColumn, CrewMember, LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType, MockLabEqCrewDto, MockLabEqDbDto, MockLabEqRateTableDto, MockLabEqRateTableMemberDto, MockLabEqTradeDto } from "../../../../../data-access/src";

export class ChooseCrewState {
    labEqType: LabEqType;

    allDatabases: LabEqDbDto[];
    allTrades: LabEqTradeDto[];
    allCrews: LabEqCrewDto[];
    allRateTables: LabEqRateTableDto[];
    allRateTableMembers: LabEqRateTableMemberDto[];

    //filtered lists - the choices of the combobox dropdowns
    crews: LabEqCrewDto[];
    rateTables: LabEqRateTableDto[];
    rateTableColumns: BaseRateColumn[];

    selectedDatabase: LabEqDbDto;
    selectedCrew: LabEqCrewDto;
    selectedRateTable: LabEqRateTableDto;
    selectedColumn: BaseRateColumn;

    crewMemberRows: CrewMemberRow[];

    compositeRate: number;
    crewRate: number;
    crewQuantity: number;

    init(crewCode: string = "", databaseName: string = "", rateTableName: string = "", rateTableColumnName: string = "") {
        if (databaseName && this.allDatabases) {
            this.selectedDatabase = this.allDatabases.find(d => d.name === databaseName);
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

                crewMemberRow.trade = this.allTrades.find(t => t.id === crewMember.tradeId);
                crewMemberRow.quantity = crewMember.quantity;

                if (this.selectedRateTable && this.selectedColumn && this.allRateTableMembers && this.allRateTableMembers.length) {
                    const columnIndex = this.selectedRateTable.baseRateColumns.findIndex(c => c.name === this.selectedColumn.name);
                    const rateTableMember = this.allRateTableMembers.find(m => m.tradeId === crewMember.tradeId && m.rateTableId === this.selectedRateTable.id);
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

    // TODO: change this to "loadData" and load real data from the facades
    loadMockData() {
        this.labEqType = LabEqType.Labor;

        this.selectedCrew = undefined;
        this.selectedRateTable = undefined;
        this.selectedColumn = undefined;

        this.allDatabases = MockLabEqDbDto.getMockDbs().filter(db => db.type == this.labEqType);
        this.allRateTables = MockLabEqRateTableDto.getMockRateTables();
        this.allRateTableMembers = MockLabEqRateTableMemberDto.getMockRateTableMembers();
        this.allTrades = MockLabEqTradeDto.getMockTrades();
        this.allCrews = MockLabEqCrewDto.getMockCrews();

        this.selectedDatabase = this.allDatabases[0];
        this.setSelectedDatabase(this.selectedDatabase);
        this.setSelectedRateTable(this.rateTables[0]);
        this.setSelectedColumn(this.selectedRateTable.baseRateColumns[0]);

        this.calculate();
    }

    setSelectedDatabase(database: LabEqDbDto) {
        this.selectedDatabase = database;
        this.crews = undefined;
        this.rateTables = undefined;

        if (database) {
            this.crews = this.allCrews.filter(crew => crew.databaseId === this.selectedDatabase.id);
            this.rateTables = this.allRateTables.filter(rateTable => rateTable.databaseId === database.id);
        }

        if (this.selectedCrew && this.crews) {
            //see if the selected crew is in the new database
            const foundCrew = this.crews.find(crew => crew.code === this.selectedCrew.code);
            if (foundCrew) {
                this.selectedCrew = foundCrew;
            } else {
                this.selectedCrew = undefined;
            }
        } else {
            this.selectedCrew = undefined;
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
        } else  {
            this.selectedRateTable = undefined;
            this.rateTableColumns = undefined;
            this.selectedColumn = undefined;
        }


        this.calculate();
    }

    setSelectedCrew(crew: LabEqCrewDto) {
        if (crew && this.crews) {
            //validate the crew
            const found = this.crews.find(c => c.id === crew.id);

            if (found) {
                this.selectedCrew = crew;
            } else {
                this.selectedCrew = undefined;
            }
        } else {
            this.selectedCrew = undefined;
        }

        this.calculate();
    }

    setSelectedRateTable(rateTable: LabEqRateTableDto) {
        if (rateTable && this.rateTables) {
            // validate the rate table
            const found = this.rateTables.find(rt => rt.id === rateTable.id);

            if (found) {
                this.selectedRateTable = found;
            } else {
                this.selectedRateTable = undefined;
            }
        } else {
            this.selectedRateTable = undefined;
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

        if (this.selectedRateTable) {
            this.rateTableColumns = this.selectedRateTable.baseRateColumns;
        } else {
            this.rateTableColumns = undefined;
        }


        this.calculate();
    }

    setSelectedColumn(column: BaseRateColumn) {
        //validate the rate table column
        if (column && this.selectedRateTable && this.selectedRateTable.baseRateColumns) {
            const foundColumn = this.selectedRateTable.baseRateColumns.find(col => col.name === column.name);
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
}

export class CrewMemberRow {
    trade: LabEqTradeDto;
    quantity: number = 0;
    tradeRate: number = 0;
    totalRate: number = 0;
}
