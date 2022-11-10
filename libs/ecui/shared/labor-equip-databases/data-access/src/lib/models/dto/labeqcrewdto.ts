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
}

export class MockLabEqCrewDto {
  static getMockCrews(): LabEqCrewDto[] {
    //TODO: replace these mock crews with real data when ready
    const crews: LabEqCrewDto[] = [];

    let crew = new LabEqCrewDto();
    crew.id = "c1";
    crew.databaseId = "db0";
    crew.crewMembers = [];
    crew.code = "carp";
    crew.name = "Carpentry";
    let member = new CrewMember();
    member.quantity = 3;
    member.tradeId = "carp"
    crew.crewMembers.push(member);
    member = new CrewMember();
    member.quantity = 1;
    member.tradeId = "lab"
    crew.crewMembers.push(member);
    crews.push(crew);

    crew = new LabEqCrewDto();
    crew.id = "c2";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "lab";
    crew.name = "Labor";
    member = new CrewMember();
    member.quantity = 3;
    member.tradeId = "lab"
    crew.crewMembers.push(member);
    crews.push(crew);

    crew = new LabEqCrewDto();
    crew.id = "c3";
    crew.databaseId = "db1";
    crew.crewMembers = [];
    crew.code = "conc";
    crew.name = "Concrete";
    member = new CrewMember();
    member.quantity = 2;
    member.tradeId = "conc"
    crew.crewMembers.push(member);
    member = new CrewMember();
    member.quantity = 2;
    member.tradeId = "lab"
    crew.crewMembers.push(member);
    crews.push(crew);

    return crews;
  }
}
