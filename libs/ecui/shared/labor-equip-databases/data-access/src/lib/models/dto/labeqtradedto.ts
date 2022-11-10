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
    trade.code = "Sswk";
    trade.name = "Structural Steel Workers";
    trades.push(trade);    

    trade = new LabEqTradeDto();
    trade.id = "t1";
    trade.databaseId = "db1";
    trade.code = "CARP";
    trade.name = "Carpenter";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t2";
    trade.databaseId = "db1";
    trade.code = "ELEC";
    trade.name = "Electrician";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t3";
    trade.databaseId = "db1";
    trade.code = "CLAB";
    trade.name = "Common Laborer";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t4";
    trade.databaseId = "db1";
    trade.code = "GLAZ";
    trade.name = "Glazier";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t5";
    trade.databaseId = "db1";
    trade.code = "CEFI";
    trade.name = "Cement Finishers";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t6";
    trade.databaseId = "db1";
    trade.code = "ROOF";
    trade.name = "Roofer";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t7";
    trade.databaseId = "db1";
    trade.code = "MNGR";
    trade.name = "Manager";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t8";
    trade.databaseId = "db1";
    trade.code = "FORM";
    trade.name = "Foreman";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t9";
    trade.databaseId = "db1";
    trade.code = "ENGR";
    trade.name = "Engineer";
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t10";
    trade.databaseId = "db1";
    trade.code = "ELEV";
    trade.name = "Elevator Installer";
    trades.push(trade);

    return trades.sort((a,b) => a.code < b.code ? -1 : (a.code > b.code ? 1: 0));
  }
}
