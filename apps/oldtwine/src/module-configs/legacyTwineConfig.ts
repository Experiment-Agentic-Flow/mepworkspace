import { LegacyTwineConfig } from '../legacyTwineConfig';

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const legacyTwineConfig: LegacyTwineConfig = {
    legacyTwineURI: env.legacyTwineURI
}