import { AssemblyMemberType } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';

export class AssemblyMemberPickerEntry {
  public userMadeChange = false;
  constructor(
    public takeoffItem: AddEstimateTakeoffItem,
    public memberIndex: number,
    public memberType: AssemblyMemberType
  ) {}
}
