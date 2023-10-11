export interface ToolGroup{
        key: string,
        keyIcon: string,
        apps:string[],
        items:ToolItem[]
}

export interface ToolItem {
    // id: number,
    // key: string,
    // keyIcon: string,
    // apps:string[],
    itemName: string ;
    itemIcon: string ;
}