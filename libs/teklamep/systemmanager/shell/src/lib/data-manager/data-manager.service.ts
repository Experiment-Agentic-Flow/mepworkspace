/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable } from '@angular/core';
import * as List from './list.json';
import { SystemProperties, ListProperty } from '@hcworkspace/teklamep/systemmanager/util';
import { __core_private_testing_placeholder__ } from '@angular/core/testing';
import '@hcworkspace/teklamep/shared/set-extend';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';

@Injectable({
  providedIn: 'root'
})
export class DataManagerService {
  private readonly emptyString = '';
  private systemProperties: Array<SystemProperties>;
  private disciplineList: Set<ListProperty> = new Set<ListProperty>();
  private systemTypeList: Set<ListProperty> = new Set<ListProperty>();

  constructor(private errorHandlerService: ErrorHandlerService) {}

  /**
   * Retrives data from an outside source
   */
  public getData() {
    try {
      const dataString = JSON.stringify(List);
      this.systemProperties = JSON.parse(dataString);
      this.mapData();
    } catch (ex) {
      this.errorHandlerService.handleError(ex);
    }
  }

  /**
   * Initializes data and populates the lists
   */
  private mapData() {
    try {
      if (!this.systemProperties || this.systemProperties.length === 0) {
        throw new Error(this.emptyString);
      }

      // systemPropertiesArray will be used for validate properteis
      const systemPropertiesArray = Object.keys(new SystemProperties());
      this.systemProperties.forEach((element: SystemProperties) => {
        systemPropertiesArray.forEach(prop => {
          if (!element[prop]) {
            throw new Error(this.emptyString);
          }
        });

        this.disciplineList.addUnique<ListProperty>(
          { key: element.disciplineKey, name: element.discipline },
          (item1, item2) => item1.name === item2.name
        );
        this.systemTypeList.addUnique({ key: element.systemKey, name: element.systemType });
      });
    } catch (ex) {
      this.errorHandlerService.handleError(ex);
    }
  }

  /**
   * Filters system types list based on a discipline key
   * @param disciplineKey
   * @returns filtered system types list
   */
  public filterSystemTypes(disciplineKey: string): Array<ListProperty> {
    const filteredList = new Set<ListProperty>();
    this.systemProperties.forEach(systemProperty => {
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
  public filterSystemNameCodes(systemKey: string): Array<ListProperty> {
    const filteredList = new Set<ListProperty>();
    this.systemProperties.forEach(systemProperty => {
      if (systemProperty.systemKey === systemKey) {
        filteredList.addUnique({ name: systemProperty.systemName, code: systemProperty.systemCode });
      }
    });
    return [...filteredList];
  }

  /**
   * Gets discipline key of a system type based on system key
   * @param systemTypeKey
   * @returns discipline key of system type
   */
  public getDisciplineKeyOfSystemType(systemTypeKey: string): string {
    return this.systemProperties.find(systemProperty => systemProperty.systemKey === systemTypeKey).disciplineKey;
  }

  /**
   * Gets disciplines
   */
  get disciplines() {
    return [...this.disciplineList];
  }

  /**
   * Gets system types
   */
  get systemTypes() {
    return [...this.systemTypeList];
  }

  /**
   * Sends data
   */
  public sendData() {
    const dataToSend = JSON.stringify(this.systemProperties);
  }

  /**
   * Creates system property
   * @param listProperty
   * @param systemKey
   * @param disciplineKey
   */
  public createSystemProperty(listProperty: ListProperty, systemKey: string, disciplineKey: string) {}

  /**
   * Updates system property
   * @param oldListProperty Old values of the list property
   * @param listProperty
   * @param systemKey
   * @param disciplineKey
   */
  public updateSystemProperty(
    oldListProperty: ListProperty,
    listProperty: ListProperty,
    systemKey: string,
    disciplineKey: string
  ) {}
}
