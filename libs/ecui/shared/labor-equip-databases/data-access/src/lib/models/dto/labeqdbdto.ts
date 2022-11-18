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


export class MockLabEqDbDto {
  static getMockDbs(): LabEqDbDto[] {
    //TODO: replace these mock crews with real data when ready
    const dbs: LabEqDbDto[] = [];

    let db = new LabEqDbDto();
    db.id = "db123";
    db.name = "Db 123";
    db.lastModified = new Date();
    dbs.push(db);

    db = new LabEqDbDto();
    db.id = "db456";
    db.name = "Db 456";
    db.lastModified = new Date();
    dbs.push(db);

    return dbs;
  }
}

