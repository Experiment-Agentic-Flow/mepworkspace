/**
 * Interface for the 'Project' data
 */

import { Regulation } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

export interface Project {
  id?: string;
  name?: string;
  regulation?: Regulation;
  components: IViewComponentDictionary;
  connections?: Connection[];
}

export interface ViewComponent {
  Id?: string;
  Name?: string;
  Discriminator?: string;
}

export interface IViewComponentDictionary {
  [index: string]: ViewComponent;
}

export interface INetworkCalculationDictionary {
  [index: string]: NetworkCalculation;
}

export interface IComponentCalculationDictionary {
  [index: string]: object;
}

export class ComponentCalculationDictionary implements IComponentCalculationDictionary {
  [index: string]: object;
}

export class NetworkCalculationDictionary implements INetworkCalculationDictionary {
  [index: string]: NetworkCalculation;
}

export interface NetworkCalculation {
  ComponentCalculations: IComponentCalculationDictionary;
  Messages: CalculationMessage[];
}

export interface CalculationMessage {
  ShortDescription: string;
  Description: string;
  CalculationText: string;
  ComponentId: string;
  MessageType: MessageType;
}

export enum MessageType {
  Error,
  Warning,
  Note,
}

export interface Connection {
  component1Id: string;
  component1ConnectorId: string;
  component2Id: string;
  component2ConnectorId: string;
}

export interface CreateProjectResponse {
  projectId: string;
}

export interface ProjectCalculation {
  id?: string;
  NetworkCalculations: INetworkCalculationDictionary;
}
