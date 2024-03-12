import { ViewComponent } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';
import { SupplyView } from './SupplyView';
import { CableView } from './CableView';
import { LoadView } from './LoadView';
import { DistributionBoardView } from './DistributionBoardView';
import { IComponentView } from './IComponentView';


export class ComponentViewFactory {
  createComponentView(component: ViewComponent): IComponentView {
    if (component == null) {
      throw new Error("createComponentView must be provided with a valid component");
    }

    switch (component.Discriminator) {
      case "Supply": {
        return new SupplyView(component);
      }
      case "Cable": {
        return new CableView(component);
      }
      case "Load": {
        return new LoadView(component);
      }
      case "DistributionBoard": {
        return new DistributionBoardView(component);
      }
    };

    throw new Error("createComponentView encountered an unknown component type: " + component.Discriminator);
  }
}
