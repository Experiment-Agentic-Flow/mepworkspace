import { Injectable } from "@angular/core";

export interface ItemTypeOrder { subProductName: string, itemType: string }

@Injectable()
export class PricedItemsOrderService {
  private ItemTypeOrder: ItemTypeOrder[] = [
    
    { subProductName: 'default', itemType: 'Pipe' }, 
    { subProductName: 'default', itemType: 'Nipple' }, 
    { subProductName: 'default', itemType: 'Elbow' }, 
    { subProductName: 'default', itemType: 'Sweep' }, 
    { subProductName: 'default', itemType: 'ReturnBlend' }, 
    { subProductName: 'default', itemType: 'Tee' }, 
    { subProductName: 'default', itemType: 'Sanitary Tee' }, 
    { subProductName: 'default', itemType: 'Reducer' }, 
    { subProductName: 'default', itemType: 'Bushing' }, 
    { subProductName: 'default', itemType: 'Coupling' }, 
    { subProductName: 'default', itemType: 'Adapter' }, 
    { subProductName: 'default', itemType: 'Cap' },
    { subProductName: 'default', itemType: 'Plug' },
    { subProductName: 'default', itemType: 'Combination' },
    { subProductName: 'default', itemType: 'Double Combination' }, 
    { subProductName: 'default', itemType: 'Lateral' }, 
    { subProductName: 'default', itemType: 'Wye' }, 
    { subProductName: 'default', itemType: 'Double-Wye' }, 
    { subProductName: 'default', itemType: 'Cross' }, 
    { subProductName: 'default', itemType: 'O-Let' }, 
    { subProductName: 'default', itemType: 'Union' }, 
    { subProductName: 'default', itemType: 'P-Trap' }, 
    { subProductName: 'default', itemType: 'RunningTrap' }, 
    { subProductName: 'default', itemType: 'S-Trap' }, 
    { subProductName: 'default', itemType: 'Flange' }, 
    { subProductName: 'default', itemType: 'Gasket' }, 
    { subProductName: 'default', itemType: 'Valve' }, 
    { subProductName: 'default', itemType: 'FloorFlange' }, 
    { subProductName: 'default', itemType: 'LockNut' },
    { subProductName: 'default', itemType: 'Multiport3' },
    { subProductName: 'default', itemType: 'Multiport4' },
    { subProductName: 'default', itemType: 'Multiport6' },
    { subProductName: 'default', itemType: 'Custom Item' },
    { subProductName: 'default', itemType: 'RndRed' },
   
  ];

  getItemTypeOrder() {
    return this.ItemTypeOrder;
  }

  
}