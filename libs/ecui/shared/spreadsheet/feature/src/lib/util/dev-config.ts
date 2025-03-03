import { Injectable } from "@angular/core";

// Private configuration for developers
@Injectable({ providedIn: "root" })
export class DevConfig { // TODOSS - to be removed
  // Dan: Turn it on for filter button BUT don't check in your change
  showFilter = false;
}