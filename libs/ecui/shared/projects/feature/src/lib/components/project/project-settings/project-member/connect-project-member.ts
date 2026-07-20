import { ConnectRoles } from './connect-roles';

export class ConnectProjectMember {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;

  get fullname(): string {
    return this.firstName ? `${this.firstName} ${this.lastName}` : this.email;
  }
  get isAdmin(): boolean {
    return this.role === ConnectRoles.Admin;
  }

  constructor(value: any) {
    this.id = value.id;
    this.email = value.email;
    this.firstName = value.firstName;
    this.lastName = value.lastName;
    this.role = value.role;
  }
}
