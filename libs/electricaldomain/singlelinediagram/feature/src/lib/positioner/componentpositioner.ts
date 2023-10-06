import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Connection } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';
import { IComponentView } from './IComponentView';
import { Rectangle } from './Rectangle';
import { SupplyView } from './SupplyView';
import { CableView } from './CableView';
import { LoadView } from './LoadView';
import { DistributionBoardView } from './DistributionBoardView';
import { Position } from './Position';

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

      let network1 = this.findContainingNetwork(result, component1.getId());
      let network2 = this.findContainingNetwork(result, component2.getId());
      
      if (network1 == undefined && network2 == undefined){
        let network = new Network();
        network.addComponent(component1);
        network.addComponent(component2);
        network.addConnection(connection);
        result.push(network);
      }
      else if (network1 != undefined && network2 == undefined){
        network1.addComponent(component2);
        network1.addConnection(connection);
      }
      else if (network1 == undefined && network2 != undefined){
        network2.addComponent(component1);
        network2.addConnection(connection);
      }
      else if (network1 != undefined && network2 != undefined){
        network1.appendNetwork(network2);
        network1.addConnection(connection);
        let i = result.indexOf(network2);
        result.splice(i, 1);

      }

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
      let item = queue.shift()!;
      if (encountered.has(item)){
        continue;
      }
      encountered.add(item);
      topDownComponents.push(item);
      item.downstreamComponents.forEach(p => queue.push(p));
    }

    for (let i = topDownComponents.length - 1; i >= 0; i--){
      topDownComponents[i].componentPositioner.calculateWidth(topDownComponents[i].downstreamComponents);
    }

    let queue2: X[] = [];
    encountered = new Set<NetworkComponent>();
    let maxX = this.originX;
    let maxY = this.originY;
    queue2.push(new X(this.originX, this.originY, topComponent));
    while(queue2.length > 0){
      
      let item = queue2.shift()!;
      if (encountered.has(item.component)){
        continue;
      }
      encountered.add(item.component);

      item.component.componentPositioner.updatePosition(item.originX, item.originY);

      maxX = Math.max(maxX, item.originX + item.component.componentPositioner.width);
      maxY = Math.max(maxY, item.originY + item.component.componentPositioner.height);

      let left = item.originX;
      let top = item.originY + item.component.componentPositioner.height;
      item.component.downstreamComponents.forEach(element => {
        queue2.push(new X(left, top, element));
        left = left + element.componentPositioner.width + 50;
      });
    }

    return new Rectangle(new Position(this.originX, this.originY), new Position(maxX, maxY));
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
class X{
  constructor(public originX: number, public originY: number, public component: NetworkComponent){}
}
class NetworkComponent{

  public upstreamComponents: NetworkComponent[] = [];
  public downstreamComponents: NetworkComponent[] = [];
  public componentPositioner: IComponentPositioner;
  constructor(public component: IComponentView){
    if (component instanceof SupplyView){
      this.componentPositioner = new SupplyComponentPositioner(component);
    }
    else if(component instanceof CableView){
      this.componentPositioner = new CableComponentPositioner(component);
    }
    else if (component instanceof LoadView){
      this.componentPositioner = new LoadComponentPositioner(component);
    }
    else if (component instanceof DistributionBoardView){
      this.componentPositioner = new DistributionBoardComponentPositioner(component);
    }
    else{
      throw new Error("Unrecognised component view type");
    }
  }
  addDownstream(component: NetworkComponent):void{
    this.downstreamComponents.push(component);
  }
  addUpstream(component: NetworkComponent):void{
    this.upstreamComponents.push(component);
  }
  hasInputs():boolean{
    return this.upstreamComponents.length > 0;
  }

  static totalWidth(components: NetworkComponent[], gap: number): number{
    let w = 0;
    components.forEach((p, i) => {
      w += p.componentPositioner.width;
      if (i > 0){
        w += gap;
      }
    });
    return w;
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

  appendNetwork(network: Network): void{
    network.Components.forEach(p => this.addComponent(p));
    network.Connections.forEach(p => this.addConnection(p));
  }
}

interface IComponentPositioner{
  width: number;
  height: number;
  calculateWidth(networkComponents: NetworkComponent[]): void;
  updatePosition(originX: number, originY: number):void;
}

class SupplyComponentPositioner implements IComponentPositioner{
  width: number = 0;
  height: number = 100;
  constructor(private supply: SupplyView){}
  calculateWidth(networkComponents: NetworkComponent[]): void {
    this.width = Math.max(100, NetworkComponent.totalWidth(networkComponents, 50));
  }
  updatePosition(originX: number, originY: number):void{
    this.supply.position = new Position(originX + (this.width * 0.5), originY + 100);
  }
}
class LoadComponentPositioner implements IComponentPositioner{
  width: number = 0;
  height: number = 100;
  constructor(private load: LoadView){}
  calculateWidth(networkComponents: NetworkComponent[]): void {
    this.width = 100;
  }
  updatePosition(originX: number, originY: number):void{
    this.load.position = new Position(originX + (this.width * 0.5), originY);
  }
}
class CableComponentPositioner implements IComponentPositioner{
  width: number = 0;
  height: number = 200;
  constructor(private cable: CableView){}
  calculateWidth(networkComponents: NetworkComponent[]): void {
    this.width = Math.max(0, NetworkComponent.totalWidth(networkComponents, 50));
  }
  updatePosition(originX: number, originY: number):void{
    this.cable.positions = [];
    this.cable.positions.push(new Position(originX + (this.width * 0.5), originY));
    this.cable.positions.push(new Position(originX + (this.width * 0.5), originY + 200));
  }
}
class DistributionBoardComponentPositioner implements IComponentPositioner{
  width: number = 0;
  height: number = 200;
  constructor(private distributionBoard: DistributionBoardView){}
  calculateWidth(networkComponents: NetworkComponent[]): void {
    this.width = Math.max(200, NetworkComponent.totalWidth(networkComponents, 50));
  }
  updatePosition(originX: number, originY: number):void{
    this.distributionBoard.startPosition = new Position(originX, originY + 100);
    this.distributionBoard.endPosition = new Position(originX + this.width, originY + 100);
  }
}