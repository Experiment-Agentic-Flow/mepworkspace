import { UserResponse } from "./user-response";

export class UserDetailsResponse extends UserResponse {
  company: {
    id?: string;
    name?: string;
    website?: string;
    image?: string;
  };
  companyAdmin?: boolean;
  language?: string;
  createdOn?: string;
  modifiedOn?: string;
  podLocation?: string;
  thumbnail?: string;
  timeZone?: string;
  title?: string;
  role?: string;
  tiduuid?: string;
  viewerBackground?: {
    r: number;
    g: number;
    b: number;
    a: number;
  };
}
