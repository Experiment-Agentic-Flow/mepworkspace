// This is just an idea of how to direct certain things
export enum WbsTypeFlags {
    None = 0x00000000,
    IsDefaultWbsType = 1 << 0,
    NoCodeField = 1 << 1,
    CodeKey = 1 << 2,
    NameKey = 1 << 3,
    IsJobCostCategoryType = 1 << 4,
    IsHierarchyHeadPlaceholder = 1 << 8,
}
