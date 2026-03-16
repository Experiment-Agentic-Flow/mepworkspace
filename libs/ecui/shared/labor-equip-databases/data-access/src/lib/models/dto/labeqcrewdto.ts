export class CrewMember {
    static constraints = {name: {minLength: 1, maxLength: 40}};
    tradeId: string;
    quantity: number;
}

export class LabEqCrewDto {
    static constraints = {code: {minLength: 1, maxLength: 40}, name: {minLength: 0, maxLength: 80}};
    id: string;
    databaseId: string;
    code: string;
    name: string;
    crewMembers: CrewMember[];
    isDeleted: boolean;
    lastModified: Date;

    constructor() {
      this.id = null;
      this.databaseId = "";
      this.code = "";
      this.name = "";
      this.isDeleted = false;
      this.crewMembers = [];
    }
}

// This mock data is constructed to work with the other LabEq mock datas.  Do not edit it 
// in a way that would break the other mock data.  Don't remove it either.
export class MockLabEqCrewDto {
  static getMockCrews(): LabEqCrewDto[] {
    //TODO: replace these mock crews with real data when ready
    const crews: LabEqCrewDto[] = [];

    let crew = new LabEqCrewDto();
    crew.id = "c1";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "CARP";
    crew.name = "Carpentry";
    let member = new CrewMember();
    member.quantity = 2;
    member.tradeId = "t1"
    crew.crewMembers.push(member);
    member = new CrewMember();
    member.quantity = 2;
    member.tradeId = "t3"
    crew.crewMembers.push(member);
    crews.push(crew);

    crew = new LabEqCrewDto();
    crew.id = "c2";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "CLAB";
    crew.name = "Common Laborer";
    member = new CrewMember();
    member.quantity = 1;
    member.tradeId = "t3"
    crew.crewMembers.push(member);
    crews.push(crew);

    crew = new LabEqCrewDto();
    crew.id = "c3";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "ELEC";
    crew.name = "Electricians";
    member = new CrewMember();
    member.quantity = 1;
    member.tradeId = "t2"
    crew.crewMembers.push(member);
    crews.push(crew);

    crew = new LabEqCrewDto();
    crew.id = "c4";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "ROOF";
    crew.name = "Roofer";
    member = new CrewMember();
    member.quantity = 1;
    member.tradeId = "t6"
    crew.crewMembers.push(member);
    crews.push(crew);

    crew = new LabEqCrewDto();
    crew.id = "c5";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "GLASS";
    crew.name = "Window installer";
    member = new CrewMember();
    member.quantity = 2;
    member.tradeId = "t4"
    crew.crewMembers.push(member);
    crews.push(crew);

    crew = new LabEqCrewDto();
    crew.id = "c6";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "CONC";
    crew.name = "Concrete";
    member = new CrewMember();
    member.quantity = 2;
    member.tradeId = "t5"
    crew.crewMembers.push(member);
    crews.push(crew);

    crew = new LabEqCrewDto();
    crew.id = "c7";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "ELEC";
    crew.name = "Electrician";
    member = new CrewMember();
    member.quantity = 2;
    member.tradeId = "t2"
    crew.crewMembers.push(member);
    crews.push(crew);

    return crews;
  }
}
