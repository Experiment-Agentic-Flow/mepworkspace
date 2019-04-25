import { SocketsConfig } from "@hcworkspace/sockets";


const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const socketsConfig: SocketsConfig =
{

  socketsURI: env.socketsURI,
  production: env.production

}
