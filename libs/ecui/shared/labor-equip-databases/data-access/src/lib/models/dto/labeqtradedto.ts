export class LabEqTradeDto {
    static constraints = {code: {minLength: 1, maxLength: 40}, name: {minLength: 0, maxLength: 80}};
    id: string;
    databaseId: string;
    code: string;
    name: string;
    isDeleted: boolean;
    lastModified: Date;
}

export class MockLabEqTradeDto {
    static getMockTrades(): LabEqTradeDto[] {
        //TODO: replace these mock trades with real data when ready
        const trades: LabEqTradeDto[] = [];
        let trade: LabEqTradeDto;

        trade = new LabEqTradeDto();
        trade.id = "t0";
        trade.databaseId = "db1";
        trade.code = "SSWK";
        trade.name = "Structural Steel Workers";
        trade.lastModified = new Date();
        trades.push(trade);    

        trade = new LabEqTradeDto();
        trade.id = "t1";
        trade.databaseId = "db1";
        trade.code = "CARP";
        trade.name = "Carpenter";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t2";
        trade.databaseId = "db1";
        trade.code = "ELEC";
        trade.name = "Electrician";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t3";
        trade.databaseId = "db1";
        trade.code = "CLAB";
        trade.name = "Common Laborer";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t4";
        trade.databaseId = "db1";
        trade.code = "GLAZ";
        trade.name = "Glazier";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t5";
        trade.databaseId = "db1";
        trade.code = "CEFI";
        trade.name = "Cement Finishers";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t6";
        trade.databaseId = "db1";
        trade.code = "ROOF";
        trade.name = "Roofer";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t7";
        trade.databaseId = "db1";
        trade.code = "MNGR";
        trade.name = "Manager";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t8";
        trade.databaseId = "db1";
        trade.code = "FORM";
        trade.name = "Foreman";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t9";
        trade.databaseId = "db1";
        trade.code = "ENGR";
        trade.name = "Engineer";
        trade.lastModified = new Date();
        trades.push(trade);

        trade = new LabEqTradeDto();
        trade.id = "t10";
        trade.databaseId = "db1";
        trade.code = "ELEV";
        trade.name = "Elevator Installer";
        trade.lastModified = new Date();
        trades.push(trade);

        return trades.sort((a,b) => a.code < b.code ? -1 : (a.code > b.code ? 1: 0));
    }
}