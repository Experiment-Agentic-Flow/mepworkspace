export interface UserSetting {
  id: string;
  link?: string;
  description: string;
  isVisible: boolean;
  onClick?: () => void;
}
