import { ConnectProjectAccount } from "./connect-project-account";

export class ConnectLicense {
  id: string;
  subscriptionId: string;
  orgName: string;
  ownerId: string;
  accounts: ConnectProjectAccount[];
  ecomSource: string;
  type: string;
  sku: string;
  name: string;
  description: string;
  maxProjects: number;
  maxStorage: number;
  maxInvites: number;
  maxCollaborators: number;
  maxUsers: number;
  maxForms: number;
  mrp: boolean;
  statusShare: boolean;
  usedInvites: number;
  usedProjects: number;
  usedStorage: number;
  upgradeLink: string;
  ecomAdminPortalUrl: string;
};
