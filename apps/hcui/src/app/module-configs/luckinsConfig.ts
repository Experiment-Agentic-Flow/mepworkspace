import { LuckinsConfig } from "@hcworkspace/luckinsmodule";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const luckinsConfig: LuckinsConfig = {

  luckinsURI: env.luckinsURI   
  
}