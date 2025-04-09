export abstract class UserSettingsApi {
  abstract updateUserSettings(propertyPath: string, payload: any): void;
}
