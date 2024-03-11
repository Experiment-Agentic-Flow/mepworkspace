/**
 * Interface for the 'Project' data
 */

export interface Project {
  id?: string;
  name?: string;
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