import { IEnvironment } from './ienvironment';

/**
 * Local-development variant of the production environment.
 * Run with: `npx nx serve fabui-design --configuration=prod-local`
 *
 * All endpoints, credentials, and Trimble Connect IDs match prod -- only the
 * OAuth redirect URL is rewritten to localhost so the callback can land.
 *
 * Prerequisites for use:
 *  - OAuth: `http://localhost:4201/login` must be registered as a redirect URI on the
 *    prod TPaaS app, or login returns `invalid_grant` / `redirect_uri ... is invalid`.
 *    See apps/fabui-design/docs/troubleshooting/PROD_LOCAL_OAUTH.md (token handoff workaround).
 *  - Token escape hatch: while logged into prod FAB UI, copy `accessToken` from session
 *    storage key `fabui_design_session_token`, then open your local app at
 *    `http://localhost:4201/login?accesstoken=<TOKEN>` (see same doc).
 *  - If prod Corsa CORS-blocks localhost, add a `proxy.conf.json` dev-server proxy
 *    (separate follow-up).
 *
 * `type` stays `prod-local` for clarity; {@link resolvePlatformEnvironmentType} in
 * `app.module.ts` maps it to `'prod'` for shared `ENVIRONMENT_TYPE` injection (platform
 * libraries only accept dev | stg | prod).
 */
export const environment: IEnvironment = {
  production: true,
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4201/login',
  clientIdQ: '&client_id=',
  consumerKey: '3c6e6142-528b-42c4-ab1c-8f7dea5d8d37',
  productId: '6b2aa02c-612e-4606-821f-803c139f10e0',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  type: 'prod-local',
  region: 'NA',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  connectURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  corsaURI: 'https://corsaapi.trimbleplatform.net/corsaservice',
  localAuthBypass: false,
  protoTcProjectMap: {
    'PROJ-001': { projectId: 'mhwSyBGKZc4', fileId: '9fVQggOQEVo' },
    'PROJ-001-BR': { projectId: 'JiiuYogHUaA' },
    'PROJ-001-DV': { projectId: '-teOHCJuIXo' },
    'PROJ-001-DM': { projectId: 'LLpo0oiyVCs' },
    'PROJ-001-FF': { projectId: 'oJCv8VwX29U' },
    'PROJ-001-GP': { projectId: 'CugfzilLQ8I' },
    'PROJ-001-HF': { projectId: '2QVFF8MHERE' },
    'PROJ-001-KC': { projectId: 'PMr6hI-PdnM' },
    'PROJ-001-TR': { projectId: 'xVAVx8EGCXA' },
    'PROJ-001-MW': { projectId: '25zZZxOcPc8' },
    'PROJ-001-PK': { projectId: 'yhXagnqTpL0' },
    'PROJ-001-TG': { projectId: 'AopvqOGC2fk' },
    'PROJ-001-KE': { projectId: 'wNknSNrUwIs' },
    'PROJ-006': { projectId: 'L8Si60RW_eE', fileId: 'izcShQJB4xM' },
    'PROJ-006-BR': { projectId: 'CXjv4Uy6oVg' },
    'PROJ-006-DV': { projectId: 'rET05IDdPoE' },
    'PROJ-006-DM': { projectId: 'NMoQJ7JT0X4' },
    'PROJ-006-FF': { projectId: 'Auc1cUwPns0' },
    'PROJ-006-GP': { projectId: 'bT6lThlDBro' },
    'PROJ-006-HF': { projectId: 'O1vKl7L-1Ak' },
    'PROJ-006-KC': { projectId: 'nyGABH-HOWs' },
    'PROJ-006-TR': { projectId: 'GUddiu0kiBU' },
    'PROJ-006-MW': { projectId: 'sEu5IK4DDak' },
    'PROJ-006-PK': { projectId: 'NG1KX0fHDKo' },
    'PROJ-006-TG': { projectId: 'mDL_zBRPcgw' },
    'PROJ-006-KE': { projectId: 'nsS6PBT6dJc' },
  },
};
