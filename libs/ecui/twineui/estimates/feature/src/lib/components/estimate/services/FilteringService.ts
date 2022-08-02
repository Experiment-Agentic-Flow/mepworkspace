import { Injectable, EventEmitter } from "@angular/core";

@Injectable({ providedIn: "root" })
export class FilteringService {
    filtered = new EventEmitter();
}