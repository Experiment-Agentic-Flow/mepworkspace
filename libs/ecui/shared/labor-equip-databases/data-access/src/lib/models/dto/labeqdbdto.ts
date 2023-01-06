export enum LabEqType {
    Labor,
    Equipment
}

export class LabEqDbDto {
    static constraints = {name: {minLength: 3, maxLength: 80}};
    id: string;
    name: string;
    type: LabEqType;
    isDeleted: boolean;
    lastModified: Date;
}

// This mock data is constructed to work with the other LabEq mock datas.  Do not edit it 
// in a way that would break the other mock data.  Don't remove it either.
export class MockLabEqDbDto {
    static getMockDbs(): LabEqDbDto[] {
      //TODO: replace these mock crews with real data when ready
      const dbs: LabEqDbDto[] = [];
  
        let db = new LabEqDbDto();
        db.id = "db1";
        db.name = "Labor Db 1";
        db.type = LabEqType.Labor;
        db.lastModified = new Date();
        dbs.push(db);    

        db = new LabEqDbDto();
        db.id = "db2";
        db.name = "Labor Db 2";
        db.type = LabEqType.Labor;
        db.lastModified = new Date();
        dbs.push(db);

        db = new LabEqDbDto();
        db.id = "db3";
        db.name = "Equipment Db 1";
        db.type = LabEqType.Equipment;
        db.lastModified = new Date();
        dbs.push(db);

        db = new LabEqDbDto();
        db.id = "db4";
        db.name = "Equipment Db 2";
        db.lastModified = new Date();
        dbs.push(db);

        return dbs; //.sort((a,b) => a.name < b.name ? -1 : (a.name > b.name ? 1 : 0));
    }
}