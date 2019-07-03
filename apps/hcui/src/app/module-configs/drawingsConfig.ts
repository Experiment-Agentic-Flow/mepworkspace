import { DrawingsConfig } from "@hcworkspace/drawings";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const drawingsConfig: DrawingsConfig = {
    production : env.production,
    drawingsURI: env.drawingsURI,
    drawingsConvertURI: env.drawingConvertURI,
    drawingScalesURI: env.drawingScalesURI
  }
