/**
 * Interface representing the API response from User Profile API
 * Maps directly to the API contract with optional fields
 */
export interface UserProfileApiResponse {
  firstName: string;
  lastName: string;
  email: string;
  picture?: string;
  accountName?: string;
  language?: string;
  timezone?: string;
  country?: string;
}
