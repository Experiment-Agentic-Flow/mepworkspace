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

import * as models from 'powerbi-models';
import { IEmbedConfigurationBase } from 'embed';
import { EmbedTokenViewModel } from '../../app/models/embed-token-view-model';

export class MockEmbedConfiguration implements IEmbedConfigurationBase {
  type = 'report';
  id = 'MockEmbedConfiguration_id';
  embedUrl = 'MockEmbedConfiguration_embedUrl';
  accessToken = 'MockEmbedConfiguration_accessToken';
  embedToken = {
    token: 'MockEmbedConfiguration_embedToken',
    expiration: 'MockEmbedConfiguration_expiration',
  };
  enableFilterPane = false;
  tokenType = models.TokenType.Embed;
  permissions = models.Permissions.Read;
  viewMode = models.ViewMode.View;
  settings = {
    localeSettings: {
      language: 'en',
      formatLocale: 'en',
    },
    layoutType: models.LayoutType.Master,
    navContentPaneEnabled: false,
    filterPaneEnabled: false,
  };
}
