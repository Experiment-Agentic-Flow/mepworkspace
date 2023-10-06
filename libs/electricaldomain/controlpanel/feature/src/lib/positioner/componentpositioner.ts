import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Connection, ViewComponent } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';

export class ComponentPositioner{

  constructor(private components: IComponentView[], private connections: Connection[]){}
  positionComponents(): void{
    let networks = this.generateNetworks();
  }

  private generateNetworks(): Network[]{
    let result: Network[] = [];

    let componentDictionary = Object.assign({}, ...this.components.map((x) => ({[x.getId()]: x})));

    this.connections.forEach(connection => {
      let component1 = componentDictionary[connection.Component1Id];
      let component2 = componentDictionary[connection.Component2Id];
    });

    return result;
  }
}

class Network{
  Components: IComponentView[] = [];
  Connections: Connection[] = [];
  private componentIds: Set<string> = new Set<string>();

  hasComponent(id: string): boolean{
    return this.componentIds.has(id);
  }

  addComponent(component: IComponentView): void{
    this.componentIds.add(component.getId());
    this.Components.push(component);
  }

  addConnection(connection: Connection): void{
    this.Connections.push(connection);
  }
}

export class ComponentViewFactory{
  createComponentView(component: ViewComponent): IComponentView{
    if (component == null){
      throw new Error("createComponentView must be provided with a valid component");
    }

    switch(component.Discriminator){
      case "Supply":{
        return new SupplyView(component);
      }
      case "Cable":{
        return new CableView(component);
      }
      case "Load":{
        return new LoadView(component);
      }
      case "DistributionBoard":{
        return new DistributionBoardView(component);
      }
    };
    
    throw new Error("createComponentView encountered an unknown component type: " + component.Discriminator);
  }
}

export class Position{
  x: number = 0;
  y: number = 0;
}

export class SupplyView implements IComponentView{
  constructor(private component: ViewComponent){
    if (component == null || component.Discriminator !== "Supply"){
      throw new Error("SupplyView must be provided with a Supply component");
    }
  }

  position: Position = new Position;

  getId():string{
    return this.component.Id!;
  }
}

export class CableView implements IComponentView{
  constructor(private component: ViewComponent){
    if (component == null || component.Discriminator !== "Cable"){
      throw new Error("CableView must be provided with a Cable component");
    }
  }

  positions: Position[] = [];

  getId():string{
    return this.component.Id!;
  }
}

export class LoadView implements IComponentView{
  constructor(private component: ViewComponent){
    if (component == null || component.Discriminator !== "Load"){
      throw new Error("LoadView must be provided with a Load component");
    }
  }

  position: Position = new Position;

  getId():string{
    return this.component.Id!;
  }
}

export class DistributionBoardView implements IComponentView{
  constructor(private component: ViewComponent){
    if (component == null || component.Discriminator !== "DistributionBoard"){
      throw new Error("DistributionBoardView must be provided with a DistributionBoard component");
    }
  }

  startPosition: Position = new Position;
  endPosition: Position = new Position;

  getId():string{
    return this.component.Id!;
  }
}

export interface IComponentView{
  getId():string;
}