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

import { CustomerViewModel } from '../../src/app/models/customer-view-model';
import { EmbedReportViewModel } from '../../src/app/models/embed-report-view-model';
import { EmbedTokenViewModel } from '../../src/app/models/embed-token-view-model';
import { ReportViewModel } from '../../src/app/models/report-view-model';
import { UserViewModel } from '../../src/app/models/user-view-model';
import { CustomerModel } from '../app/models/customer-model';
import { CustomerRole } from '../app/models/customer-role';

export class MockFactory {

  constructor() { }

  public static getMockUserInternal(): UserViewModel {
    const result = {
      appId: '5efa5b6764b446c7bbedd9680ddbe12a',
      customerAddress1: null,
      customerAddress2: null,
      customerCName: 'TRIMBLE INTERNAL',
      customerCTidv1: '4a97ecde-6dab-4b81-afaf-cd1bdaff93b1',
      customerCity: null,
      customerCountry: null,
      customerId: 290000,
      // fae:
      //customerIsPremium: true,
      customerFeatureType: '',
      customerPhone: null,
      customerPostalCode: null,
      customerPurchaseDate: '0001-01-01T00:00:00',
      customerRole: 'INTERNAL',
      customerState: null,
      customerTosAccepted: false,
      customerTosAcceptedBy: null,
      customerTosDate: '0001-01-01T00:00:00',
      customerTosVersion: null,
      customerUcc: null,
      email: 'mock_internal_user@trimble.com',
      enterpriseId: 402,
      firstName: 'Mock',
      jobTitle: 'Mock Job Title',
      lastLogin: new Date('2021-06-16T20:18:32.356Z'),
      lastName: 'Internal',
      loginCount: 58,
      phoneNumber: '',
      piiEffectiveDate: '0001-01-01T00:00:00Z',
      piiFlag: false,
      tosAccepted: true,
      tosDate: '2021-06-16T18:00:55.72Z',
      tosVersion: '2',
      userBookmark: '',
      userId: 'fd6f7311-ecfa-4840-9503-3696e19ca87d',
      userLanguage: '',
      userTimezone: -4,
      userTimezoneId: 18,
    } as UserViewModel;

    return result;
  }

  public static getMockUserContractor(): UserViewModel {
    const result = {
      appId: '5efa5b6764b446c7bbedd9680ddbe12a',
      customerAddress1: null,
      customerAddress2: null,
      customerCName: 'TRIMBLE CONTRACTOR',
      customerCTidv1: '13699580-c1e6-4421-96fb-d08bedccc81a',
      customerCity: null,
      customerCountry: null,
      customerId: 290005,
      // fae:
      //customerIsPremium: true,
      customerFeatureType: '',
      customerPhone: null,
      customerPostalCode: null,
      customerPurchaseDate: '0001-01-01T00:00:00',
      customerRole: 'CONTRACTOR',
      customerState: null,
      customerTosAccepted: false,
      customerTosAcceptedBy: null,
      customerTosDate: '0001-01-01T00:00:00',
      customerTosVersion: null,
      customerUcc: null,
      email: 'trimblegeneral+sysque@gmail.com',
      enterpriseId: 0,
      firstName: 'Tom',
      jobTitle: 'Mock Job Title',
      lastLogin: new Date('2021-06-16T20:18:32.356Z'),
      lastName: 'Trimble',
      loginCount: 29,
      phoneNumber: '',
      piiEffectiveDate: '0001-01-01T00:00:00Z',
      piiFlag: false,
      tosAccepted: true,
      tosDate: '2021-06-14T19:27:03.7Z',
      tosVersion: '2',
      userBookmark: '',
      userId: 'fe3ddc21-3814-4cdc-bf83-fdea9aa22fe7',
      userLanguage: '',
      userTimezone: -4,
      userTimezoneId: 18,
    } as UserViewModel;

    return result;
  }

  public static getMockUserDistributor(): UserViewModel {
    const result = {
      appId: '5efa5b6764b446c7bbedd9680ddbe12a',
      customerAddress1: '130 S ADDISON ROAD',
      customerAddress2: 'NULL',
      customerCName: 'SUNRISE ELECTRIC SUPPLY INC',
      customerCTidv1: '89ba8c22-bdac-46ac-9c15-3076c77a3139',
      customerCity: 'ADDISON',
      customerCountry: 'USA',
      customerId: 173430,
      // fae:
      //customerIsPremium: true,
      customerFeatureType: '',
      customerPhone: null,
      customerPostalCode: '60101',
      customerPurchaseDate: '0001-01-01T00:00:00',
      customerRole: 'DISTRIBUTOR',
      customerState: 'IL',
      customerTosAccepted: false,
      customerTosAcceptedBy: null,
      customerTosDate: '0001-01-01T00:00:00',
      customerTosVersion: null,
      customerUcc: null,
      email: 'trimblesunrise@yahoo.com',
      enterpriseId: 0,
      firstName: 'South',
      jobTitle: 'Mock Job Title',
      lastLogin: new Date('2021-06-16T20:24:48.112Z'),
      lastName: 'Sunrise',
      loginCount: 37,
      phoneNumber: '',
      piiEffectiveDate: '0001-01-01T00:00:00Z',
      piiFlag: false,
      tosAccepted: true,
      tosDate: '2021-06-15T19:35:25.291Z',
      tosVersion: '2',
      userBookmark: '',
      userId: '8c7d2107-de7e-482a-8a7c-b63a243c3a4b',
      userLanguage: '',
      userTimezone: -4,
      userTimezoneId: 18,
    } as UserViewModel;

    return result;
  }

  public static getMockUserManufacturer(): UserViewModel {
    const result = {
      appId: '5efa5b6764b446c7bbedd9680ddbe12a',
      customerAddress1: 'NULL',
      customerAddress2: 'NULL',
      customerCName: 'ECM INDUSTRIES LLC',
      customerCTidv1: '78784023-63c4-441c-9007-85303f1c8e9a',
      customerCity: 'NULL',
      customerCountry: 'NULL',
      customerId: 162465,
      // fae:
      // customerIsPremium: true,
      customerFeatureType: '',
      customerPhone: null,
      customerPostalCode: 'NULL',
      customerPurchaseDate: '0001-01-01T00:00:00',
      customerRole: 'MANUFACTURER',
      customerState: 'NULL',
      customerTosAccepted: false,
      customerTosAcceptedBy: null,
      customerTosDate: '0001-01-01T00:00:00',
      customerTosVersion: null,
      customerUcc: null,
      email: 'TrimbleGeneral+ECM@gmail.com',
      enterpriseId: 0,
      firstName: 'ECM',
      jobTitle: 'Mock Job Title',
      lastLogin: new Date('2021-06-16T20:27:10.003Z'),
      lastName: 'User',
      loginCount: 18,
      phoneNumber: '',
      piiEffectiveDate: '0001-01-01T00:00:00Z',
      piiFlag: false,
      tosAccepted: true,
      tosDate: '2021-06-03T19:10:17.683Z',
      tosVersion: '2',
      userBookmark: '',
      userId: 'bfbdf603-19d5-412f-b0c0-2fd2e53355cd',
      userLanguage: '',
      userTimezone: -4,
      userTimezoneId: 18,
    } as UserViewModel;

    return result;
  }

  public static getMockCustomerContractor(): CustomerViewModel {
    return {
      count: 17,
      id: 254625,
      name: 'Y/7 CONSULTING, LLC',
      role: 'CONTRACTOR',
      nameWithCount: 'Y/7 CONSULTING, LLC (17)'
    } as CustomerViewModel;
  }

  public static getMockCustomerDistributor(): CustomerViewModel {
    return {
      count: 31,
      id: 184320,
      name: 'VINSON ELECTRIC SUPPLY INC',
      role: 'DISTRIBUTOR',
      nameWithCount: 'VINSON ELECTRIC SUPPLY INC (31)'
    } as CustomerViewModel;
  }

  public static getMockCustomerManufacturer(): CustomerViewModel {
    return {
      count: 111,
      id: 294505,
      name: 'HENRAD',
      role: 'MANUFACTURER',
      nameWithCount: 'HENRAD (111)',
    } as CustomerViewModel;
  }

  public static getMockEmbedReportViewModel(): EmbedReportViewModel {
    return {
      id: 'fake-embed-report-view-model-id',
      embedUrl: 'fake-embed-report-view-model-embed-url',
      embedToken: {
        token: 'fake-EmbedTokenViewModel-token',
        expiration: 'fake-EmbedTokenViewModel-expiration',
      } as EmbedTokenViewModel,
      enableFilterPane: true,
    } as EmbedReportViewModel;
  }

  public static getMockAllReports(): ReportViewModel[] {
    return [{
      friendlyName: 'Internal',
      id: 'a2b7987e-7625-4d03-9654-b6e7a5ad494a',
      name: 'TBC_INTERNAL_DATASOURCESATREST',
    },
    {
      friendlyName: 'Contractor',
      id: '0b9a197a-30b5-4a2e-9f4b-c24b49c8b7fc',
      name: 'TBC_CONTRACTOR_ANALYTICS',
    },
    {
      friendlyName: 'Manufacturer',
      id: 'eb3b09f1-b253-45b0-8bf1-d474de2d40cb',
      name: 'TBC_MANUFACTURER_ANALYTICS',
    },
    {
      friendlyName: 'Distributor',
      id: '229b0d62-3cc3-4d08-a2df-f1d6e5a58fc7',
      name: 'TBC_DISTRIBUTOR_ANALYTICS',
    }];
  }

  public static getParentCompany(): CustomerModel{
    return {
      id: 999,
      name: 'testParent',
      role: CustomerRole.manufacturer
    } as CustomerModel;
  }

  public static getChildCompany(): CustomerModel{
    return {
      id: 888,
      name: 'testChild',
      role: CustomerRole.manufacturer
    } as CustomerModel;
  }
}
