export interface HelpTextBlock {
  title: string;
  text: string;
}

export interface HelpResource {
  type: ResourceType;
  title: string;
  linkIcon: string;
  linkLabel: string;
  badges?: string[];
  displayVector?: boolean;
}

export type ResourceType = 'video' | 'pdf';
