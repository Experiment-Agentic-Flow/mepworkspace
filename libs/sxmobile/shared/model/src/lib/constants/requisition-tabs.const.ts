import { RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';

export const requisitionTabsConst = {
  All: {
    id: 1,
    label: RequisitionStatuses.All,
  },
  Submitted: {
    id: 2,
    label: RequisitionStatuses.Submitted,
  },
  Approved: {
    id: 3,
    label: RequisitionStatuses.Approved,
  },
  Rejected: {
    id: 4,
    label: RequisitionStatuses.Rejected,
  },
};
