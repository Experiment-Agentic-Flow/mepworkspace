export interface UserAppSettingsLabEqDb {
  page: {
    closedTables: { [tableType: string] : boolean; };  
    tableHeights: { [tableType: string] : string; };
  }  
}