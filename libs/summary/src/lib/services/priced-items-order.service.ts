import { Injectable } from "@angular/core";

export interface ItemTypeOrder { componentGroup: string, itemType: string }

@Injectable()
export class PricedItemsOrderService {
  private ItemTypeOrder: ItemTypeOrder[] = [
    
    //Pipes
    { componentGroup: 'Pipes', itemType: 'Pipe' },

    //Drainage Fittings
    { componentGroup: 'Drainage Fittings', itemType: 'Sweep' },
    { componentGroup: 'Drainage Fittings', itemType: 'Elbow' },
    { componentGroup: 'Drainage Fittings', itemType: 'Tee' },
    { componentGroup: 'Drainage Fittings', itemType: 'Cross' },
    { componentGroup: 'Drainage Fittings', itemType: 'Coupling' },
    { componentGroup: 'Drainage Fittings', itemType: 'P-Trap' },
    { componentGroup: 'Drainage Fittings', itemType: 'Wye' },
    { componentGroup: 'Drainage Fittings', itemType: 'Double Wye' },
    { componentGroup: 'Drainage Fittings', itemType:'Combination' },
    { componentGroup: 'Drainage Fittings', itemType: 'Plug' },
    { componentGroup: 'Drainage Fittings', itemType: 'Cleanout' },
    { componentGroup: 'Drainage Fittings', itemType: 'Drain Cover' },
    { componentGroup: 'Drainage Fittings', itemType: 'Drain Body' },

    //Pressure Fittings
    { componentGroup: 'Pressure Fittings', itemType: 'Elbow' },
    { componentGroup: 'Pressure Fittings', itemType: 'Tee' },
    { componentGroup: 'Pressure Fittings', itemType: 'Cap' },
    { componentGroup: 'Pressure Fittings', itemType: 'Coupling' },
    { componentGroup: 'Pressure Fittings', itemType: 'Union' },
    { componentGroup: 'Pressure Fittings', itemType: 'Adaptor' },
    { componentGroup: 'Pressure Fittings', itemType: 'Reducer' },

    //Valves
    { componentGroup: 'Valves', itemType: 'Valve' },

    // Hangers
    { componentGroup: 'Hangers', itemType: 'Hanger' },

    //Accessories
    { componentGroup: 'Accessories', itemType: 'Valve' },
    //Equipment
    { componentGroup: 'Equipment', itemType: '' },
    //Custom
    { componentGroup: 'Custom', itemType: '' }
    
  ];

  getItemTypeOrder() {
    return this.ItemTypeOrder;
  }

  
}