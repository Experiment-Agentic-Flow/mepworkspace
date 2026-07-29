import { PipeTransform, Pipe } from '@angular/core';
import { UserRoleTypeEnum } from '@hcworkspace/admin-assist-portal/app';

export class EnumStringViewModel {
  id: string;
  name: string;
}

@Pipe({ name: 'userRoleType', standalone: false })
export class UserRoleTypeDisplayPipe implements PipeTransform {
  getRoleOptions(): EnumStringViewModel[] {
    return [
      {
        id: UserRoleTypeEnum.InternalCompanyDeveloper,
        name: 'Internal Developer',
      },
    ];
  }

  transform(value): string {
    let rv: string = UserRoleTypeEnum[value];
    const data = this.getRoleOptions().find((x) => x.id === value);

    if (data) {
      rv = data.name;
    }

    return rv;
  }
}
