import { Injectable } from "@angular/core";

@Injectable()
export class SocketsConfig {
  production: boolean;
  socketsURI: string;
}
