export interface UserAppSettingsAssemblies {
  page: {
    closedTables: { [tableType: string] : boolean; };  
    tableHeights: { [tableType: string] : string; };
  }  
}