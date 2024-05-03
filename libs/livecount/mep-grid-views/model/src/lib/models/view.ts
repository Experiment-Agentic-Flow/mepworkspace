export interface View {
    id: string;
    name: string;
    gridConfig?: any;
    hiddenColumnsInfo?: string[];
    isDefaultView?: boolean;
}