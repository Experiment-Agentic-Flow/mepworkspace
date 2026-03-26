import { View } from "./view";

export interface ViewGroup {
    headerName: string;
    childItems: View[];
    expanded: boolean;
}
