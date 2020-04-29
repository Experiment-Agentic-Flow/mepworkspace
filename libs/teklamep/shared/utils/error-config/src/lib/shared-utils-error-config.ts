/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export const errorType = 'error';
export const warningType = 'warning';
export const logInNeeded = { name: 'logInNeeded', type: errorType };
export const serverError = { name: 'serverError', type: errorType };
export const webAddressNotFound = {
  name: 'webAddressNotFound',
  type: warningType
};
export const wrongEditComponent = {
  name: 'wrongEditComponent',
  type: warningType
};
export const generalError = { name: 'generalError', type: errorType };
export const noDataWarning = { name: 'noData', type: warningType };
export const noDataError = { name: 'noData', type: errorType };
export const MAX_SERVER_ERROR_STATUS = 599;
export const MAX_NOT_FOUND_STATUS = 499;
export const NO_INTERNET_STATUS_CODE = 0;
