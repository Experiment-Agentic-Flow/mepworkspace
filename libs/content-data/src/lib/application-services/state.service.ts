import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
}

