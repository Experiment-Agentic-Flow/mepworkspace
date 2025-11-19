export interface AssemblySearchFilter {
    search?: AssemblySearchDetails;
    filters: Array<AssemblyPropertyFilter>;
  }

  export interface AssemblySearchDetails {
    mode: string;
    text: string;
  }

  export interface AssemblyPropertyFilter {
    property: string;
    values: Array<string>;
  }