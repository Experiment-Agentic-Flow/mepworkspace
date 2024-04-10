import { StateService } from "../services/state.service";
import { StorageService } from "../services/storage.service";
import { Injectable } from "@angular/core";

@Injectable()
export class AuthGuard {
  constructor(
    public stateService: StateService,
    public storageService: StorageService
  ) { }

  canActivate(): boolean {
    console.log('AUTH GUARDS CAN ACTIVATE CALLED');
    return true;
  }
}
