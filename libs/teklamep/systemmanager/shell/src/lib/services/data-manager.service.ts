/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable } from '@angular/core';
import * as List from './list.json';
import { SystemProperties, SystemManagerItem } from '@hcworkspace/teklamep/systemmanager/util';
import { __core_private_testing_placeholder__ } from '@angular/core/testing';
import '@hcworkspace/teklamep/shared/content-service';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { SystemManagerRequestController } from '../system-manager-controllers/system-manager-request.controller';
import { SystemManagerReceiveController } from '../system-manager-controllers/system-manager-receive.controller';

@Injectable({
  providedIn: 'root',
})
export class DataManagerService {
  private readonly emptyString = '';
  private systemProperties: Array<SystemProperties>;
  private readonly disciplineList: Set<SystemManagerItem> = new Set<SystemManagerItem>();

  constructor(
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly controller: SystemManagerRequestController,
    receiveMessageService: ReceiveMessageHandler
  ) {
    const recieveController = new SystemManagerReceiveController(this);
    receiveMessageService.registerController(recieveController);
  }

  /**
   * Retrives data from an outside source
   * @returns List of disciplines
   */
  public getData(): Array<SystemManagerItem> {
    try {
      const dataString = this.controller.getSystemProperties() ?? JSON.stringify(List);
      this.systemProperties = JSON.parse(dataString).default ?? JSON.parse(dataString);
      for (let prop of this.systemProperties) {
        prop.systemCode = prop.systemCode && prop.systemCode.trim() !== '' ? prop.systemCode : undefined;
        prop.systemName = prop.systemName && prop.systemName.trim() !== '' ? prop.systemName : prop.systemType;
      }
      this.mapData();
      return [...this.disciplineList];
    } catch (ex) {
      this.errorHandlerService.handleError(ex);
    }

    return [];
  }

  /**
   * Retrives the access token
   * @returns Access Token
   */
  public getAccessToken(): string {
    try {
      return this.controller.getAccessToken();
    } catch (ex) {
      return undefined;
    }
  }

  /**
   * Retrives the consent
   * @returns consent
   */
  public getConsent(): string {
    try {
      return this.controller.getConsent();
    } catch (ex) {
      return undefined;
    }
  }

  /**
   * Retrives selected discipline from WPF bridge
   * @returns List of disciplines
   */
  public getSelectedDiscipline(): string {
    try {
      return this.controller.getSelectedDicipline();
    } catch (ex) {
      return undefined;
    }
  }

  /**
   * Maps the data
   */
  private mapData() {
    try {
      if (!this.systemProperties || this.systemProperties.length === 0) {
        throw new Error(this.emptyString);
      }

      // systemPropertiesArray will be used for validate properteis
      const systemPropertiesInstance = new SystemProperties();
      const systemPropertiesArray = Object.keys(systemPropertiesInstance);
      for (const element of this.systemProperties) {
        if (element.disciplineKey === 'V') {
          continue;
        }
        systemPropertiesArray.forEach((prop) => {
          const nullableProps = systemPropertiesInstance.getNullableProperties();
          if (!nullableProps.includes(prop) && (!element[prop] || !element[prop].trim())) {
            throw new Error(this.emptyString);
          }
        });

        this.disciplineList.addUnique<SystemManagerItem>(
          { key: element.disciplineKey, name: element.discipline },
          (item1, item2) => item1.name === item2.name
        );
      }
    } catch (ex) {
      this.errorHandlerService.handleError(ex);
    }
  }

  /**
   * Filters system types list based on a discipline key
   * @param disciplineKey
   * @returns filtered system types list
   */
  public filterSystemTypes(disciplineKey: string): Array<SystemManagerItem> {
    const filteredList = new Set<SystemManagerItem>();
    this.systemProperties.forEach((systemProperty) => {
      if (systemProperty.disciplineKey === disciplineKey) {
        filteredList.addUnique({ key: systemProperty.systemKey, name: systemProperty.systemType });
      }
    });
    return [...filteredList];
  }

  /**
   * Filters system nameCodes list based on a system key
   * @param systemKey
   * @returns filtered system nameCodes list
   */
  public filterSystemNameCodes(systemKey: string): Array<SystemManagerItem> {
    const filteredList = new Set<SystemManagerItem>();
    this.systemProperties.forEach((systemProperty) => {
      if (systemProperty.systemKey === systemKey) {
        filteredList.addUnique({ name: systemProperty.systemName, code: systemProperty.systemCode });
      }
    });
    return [...filteredList];
  }

  /**
   * Sends data
   */
  public getJSONDataAsString(): string {
    return JSON.stringify(this.systemProperties);
  }

  /**
   * Creates system property
   * @param listProperty
   * @param systemKey
   * @param disciplineKey
   */
  public createSystemProperty(listProperty: SystemManagerItem, systemKey: string, disciplineKey: string) {
    const systemProperty = this.systemProperties.find(
      (sysProp) => sysProp.disciplineKey === disciplineKey && sysProp.systemKey === systemKey
    );
    if (
      systemProperty !== undefined &&
      systemProperty.systemName !== listProperty.name &&
      systemProperty.systemCode !== listProperty.code
    ) {
      const newSystemProperty: SystemProperties = {
        ...systemProperty,
        systemName: listProperty.name,
        systemCode: listProperty.code,
      };
      this.systemProperties.push(newSystemProperty);
    }
  }

  /**
   * Updates system property
   * @param oldListProperty Old values of the list property
   * @param listProperty
   * @param systemKey
   * @param disciplineKey
   */
  public updateSystemProperty(
    oldListProperty: SystemManagerItem,
    listProperty: SystemManagerItem,
    systemKey: string,
    disciplineKey: string
  ) {
    const systemProperty = this.systemProperties.find(
      (sysProp) =>
        sysProp.disciplineKey === disciplineKey &&
        sysProp.systemKey === systemKey &&
        sysProp.systemName === oldListProperty.name &&
        sysProp.systemCode === oldListProperty.code
    );

    if (systemProperty === undefined) {
      return;
    }

    systemProperty.systemName = listProperty.name;
    systemProperty.systemCode = listProperty.code;
  }

  /**
   * Delete system property
   * @param listProperty
   * @param systemKey
   * @param disciplineKey
   */
  public deleteSystemProperty(listProperty: SystemManagerItem, systemKey: string, disciplineKey: string) {
    const systemProperty = this.systemProperties.find(
      (sysProp) =>
        sysProp.disciplineKey === disciplineKey &&
        sysProp.systemKey === systemKey &&
        sysProp.systemName === listProperty.name &&
        sysProp.systemCode === listProperty.code
    );

    this.systemProperties = this.systemProperties.filter((property) => property !== systemProperty);
  }
}
