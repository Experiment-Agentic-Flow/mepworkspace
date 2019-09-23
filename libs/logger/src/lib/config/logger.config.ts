import { Injectable } from "@angular/core";

@Injectable()
export class LoggerConfig {
  production: boolean;
  loggerURI: string;
  showToasts: boolean;
}
