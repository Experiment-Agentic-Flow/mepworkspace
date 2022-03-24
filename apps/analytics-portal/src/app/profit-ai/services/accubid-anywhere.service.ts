import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { AnywhereInfoItem } from '../models/anywhere-info-item';
import { AnywhereUpload } from '../models/anywhere-upload';
import { EstimateRequest } from '../models/estimate-request';
import { InterpreterMode } from '../models/interpreter-mode';

@Injectable({
  providedIn: 'root',
})
export class AccubidAnywhereService {
  constructor() {}

  public getEstimateRequest(payload: AnywhereUpload, customerId: number) {
    const result = new EstimateRequest();

    result.customerId = customerId;
    result.estimatedCost = this.convertDollarString(this.checkDefinedAndReturnValue(payload, 'Net Cost'));
    result.estimatedLaborCost = this.convertDollarString(this.checkDefinedAndReturnValue(payload, 'Labor Total'));
    result.estimatedMaterialCost = this.convertDollarString(this.checkDefinedAndReturnValue(payload, 'Material Total'));
    result.jobDescription = payload.info.general.name;
    result.contractAmt = this.convertDollarString(this.checkDefinedAndReturnValue(payload, 'Final Price'));
    result.payload = JSON.stringify(payload);
    result.payloadType = InterpreterMode[InterpreterMode.accubidAnywhere];
    result.jobLocation = '';

    const startDate = moment(payload.info.datesAndDuration.startDate, ['MM/DD/YYYY', 'M/DD/YYYY']).format('YYYY-MM-DD'); // TODO: this needs to be validated with veiwpoint team
    result.startDate = startDate === 'Invalid date' ? '' : startDate;

    return result;
  }

  public checkDefinedAndReturnValue(payload, description) {
    if (!payload.finalPrice.filter((x) => x.description === description)[0]) {
      throw new Error(`Row with description ${description} does not exist in final price section`);
    } else {
      return payload.finalPrice.filter((x) => x.description === description)[0].modifiedDollars;
    }
  }

  public convertDollarString(val) {
    return Number.parseFloat(val.replaceAll('$', '').replaceAll(',', ''));
  }

  public convertToMember(value) {
    let result;

    result = value.split(' ');

    const out = [];
    result = result.forEach((element) => {
      out.push(element[0]?.toUpperCase() + element.substring(1));
    });
    result = out.join('');

    result = result.replaceAll(' ', '');
    result = result.replaceAll('.', '');

    result = result.replaceAll('$', 'Dollars');
    result = result.replaceAll('#', 'Hash');
    result = result.replaceAll('%', 'Percent');
    result = result.replaceAll('/', 'Slash');

    if (result.includes('Catalog')) {
      result = result.replace('Hash', 'Number');
    }

    result = result[0].toLowerCase() + result.substring(1);

    return result;
  }

  public parseAccubidAnywhereUpload(array: Array<Array<string>>) {
    const result = new AnywhereUpload();

    result.info = this.parseAccubidAnywhereInfo(array);

    array.forEach((row, index) => {
      if (index > 23) {
        if (this.checkEmptyRow(row)) {
          const uploadMember = this.convertToMember(array[index + 1][0]);

          if (!result.hasOwnProperty(uploadMember)) {
            throw new Error(`export file includes unexpected section:${uploadMember}`);
          }
          result[uploadMember] = this.parseAccubidAnywhereCsvSection(array, index + 2);
        }
      }
    });

    return result;
  }

  public checkEmptyRow(row: Array<string>) {
    return row.every((e) => e === '');
  }

  public parseAccubidAnywhereCsvSection(array: Array<Array<string>>, sectionStartIndex: number) {
    const headersArray = array[sectionStartIndex];
    let dataRowIndex = sectionStartIndex + 1;
    const result = [];

    while (dataRowIndex < array.length) {
      const rowObject = {};
      const rowArray = array[dataRowIndex];

      if (this.checkEmptyRow(array[dataRowIndex])) {
        break;
      }

      array[dataRowIndex].forEach((val, dataValIndex) => {
        if (headersArray[dataValIndex] !== '') {
          rowObject[this.convertToMember(headersArray[dataValIndex].trim())] = rowArray[dataValIndex].trim();
        }
      });
      result.push(rowObject);
      dataRowIndex += 1;
    }
    return result;
  }

  public parseAccubidAnywhereInfo(array: Array<Array<string>>): AnywhereInfoItem {
    const result = new AnywhereInfoItem();
    let key: string;
    for (let i = 1; i < 24; i++) {
      const firstCol = this.convertToMember(array[i][0].trim());
      const secondCol = array[i][1];

      if (firstCol === 'general' || firstCol === 'datesAndDuration') {
        key = firstCol;
      } else {
        if (!result[key]) {
          result[key] = {};
        }

        result[key][firstCol] = secondCol;
      }
    }
    return result;
  }
}
