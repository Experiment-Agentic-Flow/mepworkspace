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
  protoTcProjectMap: {
    'PROJ-001': { projectId: 'mhwSyBGKZc4', fileId: '9fVQggOQEVo' },
    'PROJ-006': { projectId: 'L8Si60RW_eE', fileId: 'izcShQJB4xM' },
  },
};
