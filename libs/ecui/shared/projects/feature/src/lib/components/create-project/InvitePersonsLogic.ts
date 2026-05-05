import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { RoleDto } from './Role'; //"common/dto/Role"
//import { UserAvatarComponent } from "common/components/UserAvatarComponent"

export class ProjectRole {
  constructor(id: number, name: string, nameKey: string) {
    this.id = id;
    this.name = name;
    this.nameKey = nameKey;
  }

  id: number;
  name: string;
  nameKey: string;
}

// TODO: What roles to choose if account doesn't have Viewer or Project Owner?
export class PersonToInvite {
  constructor(value: any, isEmail: boolean, role: ProjectRole) {
    if (!isEmail) {
      this.person = value;
    } else {
      this.email = value;
    }
    this.role = role;
  }

  isOwner = false;

  // TC Person
  person: any;
  email: string;
  role: ProjectRole;
  // EMS doesn't store user avatar, so get it from TPaaS UserProfile
  thumbnail: string;

  // Shortcut
  get fullname() {
    if (this.person) {
      return this.person.name;
    } else {
      return this.email;
    }
  }

  id = 0;

  matches(lowerEmail: string): boolean {
    if (this.person) {
      return FieldUtils.sameLocaleLowerCase(this.person.email, lowerEmail);
    }
    if (this.email) {
      return FieldUtils.sameLocaleLowerCase(this.email, lowerEmail);
    }

    return false;
  }

  //TODO
  /*setThumbnail(location: Location) {
        if (this.isOwner)
            this.thumbnail = `url(${location.prepareExternalUrl("/tpaas/userprofile/me/avatar")})`;
        else if (this.person)
        {
            // person is either UserDto or TC Person
            if (this.person.uuid) {
                // Quotes required for GUID
                this.thumbnail = `url("${location.prepareExternalUrl("/tpaas/userprofile/" + this.person.uuid + "/avatar")}")`;
            } else {
                this.thumbnail = `url(${this.person.thumbnail})`;
            }
        }
        else
            this.thumbnail = `url(${location.prepareExternalUrl("/assets/images/" + UserAvatarComponent.constEmailMember)})`;
        //console.log(`setThumbnail: ${this.thumbnail}`)
    }*/
}

export class InvitePersonsLogic {
  // Persons in the list box, w/ me 1st one as project owner
  readonly listedPersons: PersonToInvite[] = [];
  roles: ProjectRole[] = [];
  private idBase = 1;

  constructor(/*private readonly userSystems: UserSystems*/) {}

  //location: Location;
  // Caller must set location before init
  init(sessionToken: any) {
    // Reset
    this.listedPersons.clear();

    const po = this.roles.find(r => r.nameKey === RoleDto.nameKeys.projectOwner);
    /*if (!po) // fallback, should not happen when things are correctly configured
            po = this.roles.mustFind(r => r.nameKey == RoleDto.nameKeys.twineViewer);*/

    // UserSystems is loaded ready, and person has thumbnail
    const me = new PersonToInvite(sessionToken, false, po); //this.userSystems.person
    me.isOwner = true;
    //if (this.location)
    //    me.setThumbnail(this.location);

    this.listedPersons.push(me);
  }

  hasPerson(personOrEmail: any, isEmail: boolean): boolean {
    let lower: string;
    if (!isEmail) {
      let lower = '';
      if (personOrEmail.email && typeof personOrEmail.email === 'string') {
        FieldUtils.sameLocaleLowerCase(lower, personOrEmail.email);
      }

      return this.listedPersons.find(lp => lp.matches(lower)) !== null;
    }

    lower = FieldUtils.toLocaleLowerCase(personOrEmail);
    for (let i = 0; i < this.listedPersons.length; i++) {
      if (this.listedPersons[i].matches(lower)) {
        return true;
      }
    }

    return false;
  }

  private addPersonNoDup(personOrEmail: any, isEmail: boolean) {
    // Viewer
    const viewer = this.roles.mustFind(r => r.nameKey === RoleDto.nameKeys.twineViewer);
    const pi = new PersonToInvite(personOrEmail, isEmail, viewer);
    pi.id = this.idBase++;

    //if (this.location)
    //    pi.setThumbnail(this.location);

    this.listedPersons.push(pi);
  }

  addPerson(personOrEmail: any, isEmail: boolean) {
    if (!this.hasPerson(personOrEmail, isEmail)) {
      this.addPersonNoDup(personOrEmail, isEmail);
    }
  }

  removePerson(pi: PersonToInvite) {
    this.listedPersons.remove(pi);
  }

  mergePersons(): string {
    if (this.listedPersons.length <= 1) {
      return '';
    }

    const temp = new Array<object>();
    for (let i = 1; i < this.listedPersons.length; i++) {
      {
        const pi = this.listedPersons[i];
        const obj = {};
        obj['roleId'] = pi.role.id;

        if (pi.person) {
          // Uncomment when needed
          //obj["isEmail"] = false;
          obj['email'] = pi.person.email;
        } else {
          //obj["isEmail"] = true;
          obj['email'] = pi.email;
        }
        temp.push(obj);
      }
    }

    return JSON.stringify(temp);
  }

  rowBg(pi: PersonToInvite) {
    const index = this.listedPersons.indexOf(pi);
    return index % 2 === 0 ? 'member-row' : 'member-row-alt';
  }

  setRoles(data: Array<any>) {
    data.forEach(r => {
      if (r.id > 0) {
        const role = new ProjectRole(r.id, r.name, r.nameKey);
        this.roles.push(role);
      }
    });
    this.roles.sort((a, b) => FieldUtils.compareStrings(a.name, b.name));
  }
}
