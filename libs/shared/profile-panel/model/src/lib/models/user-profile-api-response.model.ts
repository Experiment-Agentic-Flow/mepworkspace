/**
 * Interface representing the API response from User Profile API
 * Maps directly to the API contract with optional fields
 */
export interface UserProfileApiResponse {
  firstName: string;
  lastName: string;
  email: string;
  picture?: string;
  _relation: {
    accountId: string;
  };
}

export interface AccountApiResponse {
  name: string;
  id: string;
}
