export interface UserAppSettingsViews {
  pinnedViews: { id: string; type: string; name: string }[];
  defaultViewId: string;
  userViews: { id: string; type: string; name: string }[];
  combineLikeItems: boolean;
}
