/**
 * Interface for the 'Project' data
 */

export interface Project {
  id?: string;
  name?: string;
  components : IViewComponentDictionary;
}

export interface ViewComponent{
  Id?: string;
  Name?: string;
  Discriminator?: string;
}

export interface IViewComponentDictionary {
  [index:string]: ViewComponent;
}