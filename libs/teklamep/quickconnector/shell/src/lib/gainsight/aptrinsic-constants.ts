/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { UniqueArticleData } from '../util/element-model';

export class AptrinsicConstants {
  static scrolledDown = 'Scrolled down';
  static selectOption = 'Selected option';
  static option = 'option';
  static optionIndex = (index: number, totalValues: number): string => `Option ${index} out of ${totalValues}`;
  static optionList = (listOfOptions: UniqueArticleData[]) => {
    let result = {};
    let counter = 1;
    listOfOptions.forEach(
      (element) => (result = { ...result, ['component ' + counter++]: element.descriptionToDisplay })
    );
    return result;
  };

  static pressedConnect = 'Pressed connect';
  static ClosedByCloseButton = "Closed by 'Cancel' button";
  static ClosedByXButton = 'Closed by X button';
}
