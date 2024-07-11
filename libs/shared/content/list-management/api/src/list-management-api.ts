import { Observable } from "rxjs";

export abstract class ListManagementApi {

  abstract customData$: Observable<any | undefined>;

  abstract loadCustomData(topazIds: string[]): void;
}
