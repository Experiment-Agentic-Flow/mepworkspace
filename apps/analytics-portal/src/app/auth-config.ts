/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { AuthConfig } from 'angular-oauth2-oidc';
import { environment } from '../../src/environments/environment';

export const authConfig: AuthConfig = {
  issuer: environment.oidcIssuer,
  clientId: environment.oidcClientId,
  redirectUri: environment.oidcRedirectUri,
  logoutUrl: environment.logoutUrl,
  silentRefreshRedirectUri: environment.oidcRedirectUri,
  // silentRefreshRedirectUri: window.location.origin + '/silent-refresh.html',
  scope: environment.oidcScope,
  // silentRefreshTimeout: 5000, // For faster testing
  // timeoutFactor: 0.25, // For faster testing
  sessionChecksEnabled: false,
  showDebugInformation: true, // Also requires enabling "Verbose" level in devtools
  clearHashAfterLogin: false,
};
