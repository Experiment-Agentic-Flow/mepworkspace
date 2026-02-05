/**
 * User Profile interface representing the domain model for user profile data
 * Retrieved from User Profile API and used throughout the profile panel feature
 */
export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  profilePictureUrl: string | null;
  accountName: string;
  language: string;
  timezone: string;
  country: string;
}
