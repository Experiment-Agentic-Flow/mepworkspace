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

import { HttpPostMessage } from 'http-post-message';
import { Embed } from 'powerbi-client';
import {
  IEmbedConfiguration,
  IReportCreateConfiguration,
  IEmbedConfigurationBase,
  IReportEmbedConfiguration,
  IDashboardEmbedConfiguration,
  ITileEmbedConfiguration,
  IVisualEmbedConfiguration,
  IQnaEmbedConfiguration,
  IBootstrapEmbedConfiguration,
} from 'powerbi-models';
import { WindowPostMessageProxy } from 'window-post-message-proxy';
import { MockEmbed } from './mock-embed';

export class MockPowerBiService {
  public accessToken: string;
  public hpm: HttpPostMessage;
  public wpmp: WindowPostMessageProxy;

  constructor() {}

  createReport(element: HTMLElement, config: IEmbedConfiguration | IReportCreateConfiguration): Embed {
    return new MockEmbed() as unknown as Embed;
  }

  init(container?: HTMLElement, config?: IEmbedConfiguration): Embed[] {
    return [new MockEmbed() as unknown as Embed];
  }

  embed(
    element: HTMLElement,
    config?:
      | IEmbedConfigurationBase
      | IReportEmbedConfiguration
      | IDashboardEmbedConfiguration
      | ITileEmbedConfiguration
      | IVisualEmbedConfiguration
      | IQnaEmbedConfiguration
  ): Embed {
    return new MockEmbed() as unknown as Embed;
  }

  load(
    element: HTMLElement,
    config?:
      | IEmbedConfigurationBase
      | IReportEmbedConfiguration
      | IDashboardEmbedConfiguration
      | ITileEmbedConfiguration
      | IVisualEmbedConfiguration
      | IQnaEmbedConfiguration
  ): Embed {
    return new MockEmbed() as unknown as Embed;
  }

  bootstrap(
    element: HTMLElement,
    config:
      | IBootstrapEmbedConfiguration
      | IReportEmbedConfiguration
      | IDashboardEmbedConfiguration
      | ITileEmbedConfiguration
      | IVisualEmbedConfiguration
      | IQnaEmbedConfiguration
  ): Embed {
    return new MockEmbed() as unknown as Embed;
  }

  embedInternal(
    element: HTMLElement,
    config?:
      | IEmbedConfigurationBase
      | IReportEmbedConfiguration
      | IDashboardEmbedConfiguration
      | ITileEmbedConfiguration
      | IVisualEmbedConfiguration
      | IQnaEmbedConfiguration,
    phasedRender?: boolean,
    isBootstrap?: boolean
  ): Embed {
    return new MockEmbed() as unknown as Embed;
  }

  getNumberOfComponents(): number {
    return 99;
  }

  getSdkSessionId(): string {
    return 'MockPowerBiService_getSdkSessionId';
  }

  enableAutoEmbed(): void {}

  get(element: HTMLElement): Embed {
    return new MockEmbed() as unknown as Embed;
  }

  find(uniqueId: string): Embed {
    return new MockEmbed() as unknown as Embed;
  }

  addOrOverwriteEmbed(component: Embed, element: HTMLElement): void {}

  reset(element: HTMLElement): void {}

  handleTileEvents(event: any): void {}

  preload(
    config:
      | IEmbedConfigurationBase
      | IReportEmbedConfiguration
      | IDashboardEmbedConfiguration
      | ITileEmbedConfiguration
      | IVisualEmbedConfiguration
      | IQnaEmbedConfiguration,
    element?: HTMLElement
  ): HTMLIFrameElement {
    return {} as HTMLIFrameElement;
  }
}
