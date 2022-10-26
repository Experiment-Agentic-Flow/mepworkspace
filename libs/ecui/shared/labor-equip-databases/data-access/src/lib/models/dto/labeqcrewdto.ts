export class CrewMember {
    static constraints = {name: {minLength: 1, maxLength: 40}};
    tradeId: string;
    quantity: number;
}

export class LabEqCrewDto {
    static constraints = {code: {minLength: 1, maxLength: 40}, name: {minLength: 0, maxLength: 80}};
    id: string;
    labeqdbId: string;
    code: string;
    name: string;
    crewMembers: CrewMember[];
    isDeleted: boolean;
    lastModified: Date;
}
