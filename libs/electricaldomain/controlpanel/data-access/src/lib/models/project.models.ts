/**
 * Interface for the 'Project' data
 */

import { Regulation } from "libs/electricaldomain/common/data-access/src/lib/common.models";

export interface Project {
  id?: string;
  Name?: string;
  Regulation?: Regulation;
  Components: IViewComponentDictionary;
  Connections?: Connection[];
}

export interface ViewComponent{
  Id?: string;
  Name?: string;
  Discriminator?: string;
}

export interface IViewComponentDictionary {
  [index:string]: ViewComponent;
}

export interface Connection {
  Component1Id: string;
  Component1ConnectorId: string;
  Component2Id: string;
  Component2ConnectorId: string;
}

export interface CreateProjectResponse {
  projectId: string
}