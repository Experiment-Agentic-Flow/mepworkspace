import { Rectangle } from './Rectangle';
import { Position } from './Position';
import { Network, NetworkComponent, X } from './componentpositioner';

export class NetworkPositioner {
  constructor(
    private network: Network,
    private originX: number,
    private originY: number
  ) {}

  position(): Rectangle {
    let topComponent = this.buildHeirarchy();

    let queue: NetworkComponent[] = [];
    let encountered: Set<NetworkComponent> = new Set<NetworkComponent>();
    queue.push(topComponent);
    let topDownComponents: NetworkComponent[] = [];
    while (queue.length > 0) {
      let item = queue.shift()!;
      if (encountered.has(item)) {
        continue;
      }
      encountered.add(item);
      topDownComponents.push(item);
      item.downstreamComponents.forEach((p) => queue.push(p));
    }

    for (let i = topDownComponents.length - 1; i >= 0; i--) {
      topDownComponents[i].componentPositioner.calculateWidth(topDownComponents[i].downstreamComponents);
    }

    let queue2: X[] = [];
    encountered = new Set<NetworkComponent>();
    let maxX = this.originX;
    let maxY = this.originY;
    queue2.push(new X(this.originX, this.originY, topComponent));
    while (queue2.length > 0) {
      let item = queue2.shift()!;
      if (encountered.has(item.component)) {
        continue;
      }
      encountered.add(item.component);

      item.component.componentPositioner.updatePosition(item.originX, item.originY);

      maxX = Math.max(maxX, item.originX + item.component.componentPositioner.width);
      maxY = Math.max(maxY, item.originY + item.component.componentPositioner.height);

      let left = item.originX;
      let top = item.originY + item.component.componentPositioner.height;
      item.component.downstreamComponents.forEach((element) => {
        queue2.push(new X(left, top, element));
        left = left + element.componentPositioner.width + 50;
      });
    }

    return new Rectangle(new Position(this.originX, this.originY), new Position(maxX, maxY));
  }

  buildHeirarchy(): NetworkComponent {
    let networkComponents: NetworkComponent[] = this.network.Components.map((p) => new NetworkComponent(p));
    let componentDictionary = Object.assign({}, ...networkComponents.map((x) => ({ [x.component.getId()]: x })));
    this.network.Connections.forEach((connection) => {
      var c1 = componentDictionary[connection.component1Id] as NetworkComponent;
      var c2 = componentDictionary[connection.component2Id] as NetworkComponent;
      if (
        c1.component.isInputConnector(connection.component1ConnectorId) &&
        c2.component.isOutputConnector(connection.component2ConnectorId)
      ) {
        c1.addUpstream(c2);
        c2.addDownstream(c1);
      } else if (
        c1.component.isOutputConnector(connection.component1ConnectorId) &&
        c2.component.isInputConnector(connection.component2ConnectorId)
      ) {
        c1.addDownstream(c2);
        c2.addUpstream(c1);
      } else {
        throw new Error('Something went wrong');
      }
    });

    for (let i = 0; i < networkComponents.length; i++) {
      if (!networkComponents[i].hasInputs()) {
        return networkComponents[i];
      }
    }
    throw new Error("Couldn't find input only component");
  }
}
