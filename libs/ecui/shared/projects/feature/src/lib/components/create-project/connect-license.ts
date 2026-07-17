export class ConnectLicense {
  constructor(
    public id: string,
    public name: string,
    public maxProjects: number = 0
  ) {}

  static fromDto(dto: any): ConnectLicense {
    const me = new ConnectLicense(dto.id, dto.orgName);
    me.maxProjects = dto.maxProjects;
    return me;
  }
}
