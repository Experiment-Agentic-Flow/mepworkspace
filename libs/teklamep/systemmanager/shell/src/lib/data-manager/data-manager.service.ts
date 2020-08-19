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

  constructor(private errorHandlerService: ErrorHandlerService) {}

  /**
   * Retrives data from an outside source
   * @returns List of disciplines
   */
  public getData(): Array<ListProperty> {
    try {
      const dataString = JSON.stringify(List);
      this.systemProperties = JSON.parse(dataString);
      this.mapData();

      return [...this.disciplineList];
    } catch (ex) {
      this.errorHandlerService.handleError(ex);
    }
  }

  /**
   * Retrives selected discipline from WPF bridge
   * @returns List of disciplines
   */
  public getSelectedDiscipline(): string {
    try {
      // TODO: implement proper set up for this method
      // Made the method to return randomly one of the discipline values found in list json
      const disciplines = ['Heating', 'Electrical'];
      return disciplines[Math.floor(Math.random())];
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
      const systemPropertiesArray = Object.keys(new SystemProperties());
      this.systemProperties.forEach((element: SystemProperties) => {
        systemPropertiesArray.forEach(prop => {
          if (!element[prop] || !element[prop].trim()) {
            throw new Error(this.emptyString);
          }
        });

        this.disciplineList.addUnique<ListProperty>(
          { key: element.disciplineKey, name: element.discipline },
          (item1, item2) => item1.name === item2.name
        );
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
  public createSystemProperty(listProperty: ListProperty, systemKey: string, disciplineKey: string) {
    const systemProperty = this.systemProperties.find(
      systemProperty => systemProperty.disciplineKey === disciplineKey && systemProperty.systemKey === systemKey
    );
    if (
      systemProperty !== undefined &&
      systemProperty.systemName !== listProperty.name &&
      systemProperty.systemCode !== listProperty.code
    ) {
      const newSystemProperty: SystemProperties = {
        ...systemProperty,
        systemName: listProperty.name,
        systemCode: listProperty.code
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
    oldListProperty: ListProperty,
    listProperty: ListProperty,
    systemKey: string,
    disciplineKey: string
  ) {
    const systemProperty = this.systemProperties.find(
      systemProperty =>
        systemProperty.disciplineKey === disciplineKey &&
        systemProperty.systemKey === systemKey &&
        systemProperty.systemName === oldListProperty.name &&
        systemProperty.systemCode === oldListProperty.code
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
  public deleteSystemProperty(listProperty: ListProperty, systemKey: string, disciplineKey: string) {
    const systemProperty = this.systemProperties.find(
      systemProperty =>
        systemProperty.disciplineKey === disciplineKey &&
        systemProperty.systemKey === systemKey &&
        systemProperty.systemName === listProperty.name &&
        systemProperty.systemCode === listProperty.code
    );

    this.systemProperties = this.systemProperties.filter(property => property !== systemProperty);
  }
}
