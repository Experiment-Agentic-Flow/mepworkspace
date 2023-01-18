export interface DiscoverySearchFilter {
  search?: DiscoverySearchDetails;
  filters: Array<DiscoveryPropertyFilter>;
}

export interface DiscoverySearchDetails {
  mode: string;
  text: string;
}

export interface DiscoveryPropertyFilter {
  property: string;
  values: Array<string>;
}
