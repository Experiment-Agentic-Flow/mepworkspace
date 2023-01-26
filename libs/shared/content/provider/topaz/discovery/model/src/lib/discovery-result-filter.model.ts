export interface DiscoveryResultFilterResponse {
  requestCount: number;
  missingCount: number;
  itemCount: number;
  items: Array<DiscoveryResultFilterItem>;
}

export interface DiscoveryResultFilterItem {
  identifier: string;
  item: {
    count: number;
    valueCounts: Array<DiscoveryResultFilterItemValue>;
  };
}

export interface DiscoveryResultFilterItemValue {
  count: number;
  value: string;
}
