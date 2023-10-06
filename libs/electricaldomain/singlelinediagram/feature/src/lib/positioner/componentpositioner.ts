import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Connection } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';
import { IComponentView } from './IComponentView';
import { Rectangle } from './Rectangle';

export class ComponentPositioner{

  constructor(private components: IComponentView[], private connections: Connection[]){}
  positionComponents(): void{
    let networks = this.generateNetworks();

    let originX = 0;
    let originY = 0;
    networks.forEach(network => {
      var networkPositioner = new NetworkPositioner(network, originX, originY);
      var area = networkPositioner.position();
      originX = Math.max(area.position1.x, area.position2.x);
    });
  }

  private findContainingNetwork(networks: Network[], componentId: string): Network | undefined{
    for (let i = 0; i < networks.length; i++){
      if (networks[i].hasComponent(componentId)){
        return networks[i];
      }
    }

    return undefined;
  }

  private generateNetworks(): Network[]{
    let result: Network[] = [];

    let componentDictionary = Object.assign({}, ...this.components.map((x) => ({[x.getId()]: x})));

    this.connections.forEach(connection => {
      let component1 = componentDictionary[connection.Component1Id];
      let component2 = componentDictionary[connection.Component2Id];

      //TODO handle if component1 or component2 don't exist

      if (!component1.isInputConnector(connection.Component1ConnectorId) && !component1.isOutputConnector(connection.Component1ConnectorId)){
        return;
      }
      if (!component2.isInputConnector(connection.Component2ConnectorId) && !component2.isOutputConnector(connection.Component2ConnectorId)){
        return;
      }

      let network = this.findContainingNetwork(result, component1.getId());
      if (network == undefined){
        network = this.findContainingNetwork(result, component2.getId());
      }

      if (network == undefined){
        network = new Network();
        network.addComponent(component1);
        network.addComponent(component2);
        result.push(network);
      }

      network.addConnection(connection);
    });

    this.components.forEach(component => {
      if (this.findContainingNetwork(result, component.getId()) == undefined){
        let network = new Network();
        network.addComponent(component);
        result.push(network);
      }
    });

    return result.sort((item1,item2)=> item1.Components.length - item2.Components.length);
  }
}

class NetworkPositioner{

  constructor(private network: Network, private originX: number, private originY: number){};

  position():Rectangle{
    let topComponent = this.buildHeirarchy();

    let queue: NetworkComponent[] = [];
    let encountered: Set<NetworkComponent> = new Set<NetworkComponent>();
    queue.push(topComponent);
    let topDownComponents: NetworkComponent[] = [];
    while(queue.length > 0){
      var item = queue.shift()!;
      if (encountered.has(item)){
        continue;
      }
      encountered.add(item);
      topDownComponents.push(item);
      item.downstreamComponents.forEach(p => queue.push(p));
    }
/*
    for (let i = topDownComponents.length - 1; i >= 0; i--){
      topDownComponents[i].calculateWidth();
    }*/
    return new Rectangle();
  }

  buildHeirarchy(): NetworkComponent{
    let networkComponents: NetworkComponent[] = this.network.Components.map(p => new NetworkComponent(p));
    let componentDictionary = Object.assign({}, ...networkComponents.map((x) => ({[x.component.getId()]: x})));
    this.network.Connections.forEach(connection => {
      var c1 = componentDictionary[connection.Component1Id] as NetworkComponent;
      var c2 = componentDictionary[connection.Component2Id] as NetworkComponent;
      if (c1.component.isInputConnector(connection.Component1ConnectorId) && c2.component.isOutputConnector(connection.Component2ConnectorId)){
        c1.addUpstream(c2);
        c2.addDownstream(c1);
      }
      else if (c1.component.isOutputConnector(connection.Component1ConnectorId) && c2.component.isInputConnector(connection.Component2ConnectorId)){
        c1.addDownstream(c2);
        c2.addUpstream(c1);
      }
      else{
        throw new Error("Something went wrong");
      }
    });

    for(let i = 0; i < networkComponents.length; i++){
      if (!networkComponents[i].hasInputs()){
        return networkComponents[i];
      }
    }
    throw new Error("Couldn't find input only component");
  }
}

class NetworkComponent{

  public upstreamComponents: NetworkComponent[] = [];
  public downstreamComponents: NetworkComponent[] = [];
  constructor(public component: IComponentView){}
  addDownstream(component: NetworkComponent):void{
    this.downstreamComponents.push(component);
  }
  addUpstream(component: NetworkComponent):void{
    this.upstreamComponents.push(component);
  }
  hasInputs():boolean{
    return this.upstreamComponents.length > 0;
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

interface IComponentPositioner{
  
}