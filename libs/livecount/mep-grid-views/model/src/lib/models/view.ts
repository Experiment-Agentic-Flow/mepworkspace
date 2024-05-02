export interface View {
    id: string;
    name: string;
    gridConfig?: any;
    // groupInfo?: string[];
    hiddenColumnsInfo?: string[];
    isDefaultView?: boolean;
}