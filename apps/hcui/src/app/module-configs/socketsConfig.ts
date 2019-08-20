import { SocketsConfig } from "@hcworkspace/sockets";
import { environment } from "../../environments/environment";



export const socketsConfig: SocketsConfig =
{

  socketsURI: environment.socketsURI,
  production: environment.production

}
