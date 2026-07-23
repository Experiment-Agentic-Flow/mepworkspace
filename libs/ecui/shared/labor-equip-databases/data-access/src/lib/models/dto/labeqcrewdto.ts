import { CrewMember } from './crew-member';

export { CrewMember };

export class LabEqCrewDto {
  static constraints = { code: { minLength: 1, maxLength: 40 }, name: { minLength: 0, maxLength: 80 } };
  id: string;
  databaseId: string;
  code: string;
  name: string;
  crewMembers: CrewMember[];
  isDeleted: boolean;
  lastModified: Date;

  constructor() {
    this.id = null;
    this.databaseId = '';
    this.code = '';
    this.name = '';
    this.isDeleted = false;
    this.crewMembers = [];
  }
}
