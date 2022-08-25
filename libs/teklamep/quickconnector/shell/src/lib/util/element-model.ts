/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class UniqueArticleData {
    count: number;
    trimbleId: string;
    descriptionToDisplay: string;
    trimbnail: string;
  }
  
  export class NodeSolution {
    image: string;
    nodeSolutionJson: string;
    uniqueArticleData: UniqueArticleData[];
  }
  
  export class Entity {
   id: string;
   catalogArticleProperties: Object;
   trimbnail: string;
  }
  
  export const selectedItemCss = 'selected-item';
  