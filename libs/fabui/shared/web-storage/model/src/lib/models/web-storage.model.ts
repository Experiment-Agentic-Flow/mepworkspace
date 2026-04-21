export enum WebStorageBehavior {
	Session = 'SESSION',
	Local = 'LOCAL',
	Hybrid = 'HYBRID',
}

export interface WebStorageContext<T> {
	key: string;
	behavior: WebStorageBehavior;
	includeTenant?: boolean;
	includeUser?: boolean;
}
