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

import { IInternalEventHandler } from 'embed';
import { IEmbedConfigurationBase, IBootstrapEmbedConfiguration, IReportCreateConfiguration, ISaveAsParameters } from 'powerbi-models';
import { IEventHandler } from 'service';


export class MockEmbed {

  public iframe: any = {
    style: {
      borderWidth: 10
    }
  };

  allowedEvents: string[];
  eventHandlers: IInternalEventHandler<any>[];
  service: any;
  element: HTMLElement;
  iframeLoaded: boolean;
  config: IEmbedConfigurationBase;
  bootstrapConfig: IBootstrapEmbedConfiguration;
  createConfig: IReportCreateConfiguration;
  loadPath: string;
  phasedLoadPath: string;
  embedtype: string;
  frontLoadHandler: () => any;
  lastLoadRequest: Date;

  constructor() { }

  createReport(config: IReportCreateConfiguration): Promise<void> {
    return Promise.resolve();
  }

  save(): Promise<void> {
    return Promise.resolve();
  }

  saveAs(saveAsParameters: ISaveAsParameters): Promise<void> {
    return Promise.resolve();
  }

  getPricingRequestId (): Promise<string> {
    return Promise.resolve('getPricingRequestId _result');
  }

  load(phasedRender?: boolean): Promise<void> {
    return Promise.resolve();
  }

  off<T>(eventName: string, handler?: IEventHandler<T>): void {
  }

  on<T>(eventName: string, handler: IEventHandler<T>): void {
  }

  reload(): Promise<void> {
    return Promise.resolve();
  }

  setAccessToken(accessToken: string): Promise<void> {
    return Promise.resolve();
  }

  populateConfig(config: IBootstrapEmbedConfiguration, isBootstrap: boolean): void {
  }

  fullscreen(): void {
  }

  exitFullscreen(): void {
  }

  setComponentTitle(title: string): void {
  }

  setComponentTabIndex(tabIndex?: number): void {
  }

  removeComponentTabIndex(_tabIndex?: number): void {
  }

  getId(): string {
    return 'MockEmbed_getId_result';
  }

  configChanged(): void {
  }

  getDefaultEmbedUrlEndpoint(): string {
    return 'MockEmbed_getDefaultEmbedUrlEndpoint_result';
  }

  validate(): [] {
    return [];
  }
}
