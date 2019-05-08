import { Injectable } from "@angular/core";

export interface ItemTypeOrder { componentGroup: string, itemType: string }

@Injectable()
export class PricedItemsOrderService {
  private ItemTypeOrder: ItemTypeOrder[] = [
    
    //Pipes
    { componentGroup: 'Pipes', itemType: 'Pipe' }, //

    //Drainage Fittings
    { componentGroup: 'DrainageFittings', itemType: 'Sweep' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Elbow' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Tee' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Cross' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Coupling' }, //
    { componentGroup: 'DrainageFittings', itemType: 'P-Trap' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Wye' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Double-Wye' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Combination' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Plug' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Cleanout' },
    { componentGroup: 'DrainageFittings', itemType: 'Drain Cover' },
    { componentGroup: 'DrainageFittings', itemType: 'Drain Body' },
    { componentGroup: 'DrainageFittings', itemType: 'Bushing' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Gasket' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Reducer' }, //
    { componentGroup: 'DrainageFittings', itemType: 'S-Trap' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Lateral' }, //
    { componentGroup: 'DrainageFittings', itemType: 'SanitaryTee' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Adapter' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Cap' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Multiport3' }, //
    { componentGroup: 'DrainageFittings', itemType: 'FloorFlange' }, //
    { componentGroup: 'DrainageFittings', itemType: 'ReturnBend' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Multiport4' }, //
    { componentGroup: 'DrainageFittings', itemType: 'LockNut' }, //
    { componentGroup: 'DrainageFittings', itemType: 'Double-Combination' }, //
    { componentGroup: 'DrainageFittings', itemType: 'RunningTrap' },


    //Pressure Fittings
    { componentGroup: 'PressureFittings', itemType: 'Elbow' }, //
    { componentGroup: 'PressureFittings', itemType: 'Tee' }, //
    { componentGroup: 'PressureFittings', itemType: 'Cap' }, //
    { componentGroup: 'PressureFittings', itemType: 'Coupling' }, //
    { componentGroup: 'PressureFittings', itemType: 'Union' }, //
    { componentGroup: 'PressureFittings', itemType: 'Adapter' }, //
    { componentGroup: 'PressureFittings', itemType: 'Reducer' },
    { componentGroup: 'PressureFittings', itemType: 'RndRed' }, // 
    { componentGroup: 'PressureFittings', itemType: 'Bushing' }, //
    { componentGroup: 'PressureFittings', itemType: 'Cross' }, //
    { componentGroup: 'PressureFittings', itemType: 'Flange' }, //
    { componentGroup: 'PressureFittings', itemType: 'Nipple' }, //
    { componentGroup: 'PressureFittings', itemType: 'Plug' }, //
    { componentGroup: 'PressureFittings', itemType: 'Lateral' }, //
    { componentGroup: 'PressureFittings', itemType: 'O-Let' }, //
    { componentGroup: 'PressureFittings', itemType: 'Wye' }, //
    { componentGroup: 'PressureFittings', itemType: 'P-Trap' }, //
    { componentGroup: 'PressureFittings', itemType: 'Multiport6' }, //
    { componentGroup: 'PressureFittings', itemType: 'S-Trap' }, //
    { componentGroup: 'PressureFittings', itemType: 'Combination' }, //
    { componentGroup: 'PressureFittings', itemType: 'MultiPort4' }, //
    { componentGroup: 'PressureFittings', itemType: 'Valve' }, //

    //Valves
    { componentGroup: 'Valves', itemType: 'Valve' },

    // Hangers
    { componentGroup: 'Hangers', itemType: 'Hanger' },

    //Accessories
    { componentGroup: 'Accessories', itemType: 'Valve' }, //
    
    //Equipment
    { componentGroup: 'Equipment', itemType: '' },
    
    //Custom
    { componentGroup: 'Custom', itemType: '' },

    { componentGroup: null, itemType: 'Custom Item' },
    
  ];

  getItemTypeOrder() {
    return this.ItemTypeOrder;
  }

  
}