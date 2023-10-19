import { View } from "./view";

export interface ViewGroup {
    headerName: string;
    sourceItems: View[];
    expanded: boolean;
}