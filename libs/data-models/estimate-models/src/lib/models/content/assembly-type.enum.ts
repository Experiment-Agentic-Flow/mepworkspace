export enum AssemblyType {
  Count = 'C',
  Length = 'L',
  LengthAndCount = 'LnC',
}

export function assemblyTypeStringToEnum(value: string): AssemblyType | undefined {
  switch (value) {
    case AssemblyType.Count:
      return AssemblyType.Count;
    case AssemblyType.Length:
      return AssemblyType.Length;
    case AssemblyType.LengthAndCount:
      return AssemblyType.LengthAndCount;
    default:
      return undefined; // Return undefined if the string does not match any enum value
  }
}
