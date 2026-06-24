import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { ProjectRole } from './project-role';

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
