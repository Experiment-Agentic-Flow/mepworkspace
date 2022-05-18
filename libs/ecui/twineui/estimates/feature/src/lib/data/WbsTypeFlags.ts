// This is just an idea of how to direct certain things
export enum WbsTypeFlags {
    None = 0x00000000,
    // tslint:disable-next-line: no-bitwise
    IsDefaultWbsType = 1 << 0,
    // tslint:disable-next-line: no-bitwise
    NoCodeField = 1 << 1,
    // tslint:disable-next-line: no-bitwise
    CodeKey = 1 << 2,
    // tslint:disable-next-line: no-bitwise
    NameKey = 1 << 3,
    // tslint:disable-next-line: no-bitwise
    IsJobCostCategoryType = 1 << 4,
    // tslint:disable-next-line: no-bitwise
    IsHierarchyHeadPlaceholder = 1 << 8,
}
