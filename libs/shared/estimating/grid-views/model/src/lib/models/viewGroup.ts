import { View } from "./view";

export const VIEW_GROUP_HEADERS = {
  systemViews: 'systemViews',
  myViews: 'myViews',
} as const;

export type ViewGroupHeaderKey = typeof VIEW_GROUP_HEADERS[keyof typeof VIEW_GROUP_HEADERS];

export interface ViewGroup {
    headerName: ViewGroupHeaderKey;
    childItems: View[];
    expanded: boolean;
}
