/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class UniqueArticleData {
    count: number;
    trimbleId: string;
    descriptionToDisplay: string;
  }
  
  export class NodeSolution {
    image: string;
    nodeSolutionJson: string;
    uniqueArticleData: UniqueArticleData[];
  }
  
  export class Entity {
   id: string;
   catalogArticleProperties: Object;
  }
  
  export const selectedItemCss = 'selected-item';
  