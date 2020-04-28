export interface InstallType {
    installTypeID: number;
    installType: string;
}

export interface MaterialViewModel
{
    unitsOriginID: number;
    unitsName: string;
    materialID: number;
    materialName: string;
    installTypes: InstallType[];
}