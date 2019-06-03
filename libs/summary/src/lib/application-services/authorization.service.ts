import { Observable } from "rxjs";

export abstract class AuthorizationService {
    userId$: Observable<string>;
}