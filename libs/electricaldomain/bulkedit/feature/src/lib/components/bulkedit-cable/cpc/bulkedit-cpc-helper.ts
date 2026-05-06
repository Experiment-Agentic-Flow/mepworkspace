import { BulkEditCableRowOptions, BulkEditColumnOptions, DisplayableCpc } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { cpc, Cpc, CpcOptions } from '@hcworkspace/electricaldomain/cable/data-access';

export function getCpcColumn(): BulkEditColumnOptions {
  return {
    dataField: 'cpc',
    caption: 'Cpc',
    allowEditing: true,
    width: 200,
    minWidth: 150,
    calculateDisplayValue: (rowData: any) => resolveCpcDisplayText(rowData),
    editCellTemplate: 'cpcCellTemplate',
  };
}

// TODO: Add transloco.
export function resolveCpcDisplayText(rowData: any): string {
  if (!rowData.cpc) {
    return '';
  }
  let displayText = '';

  const cpcValue = rowData.cpc as Cpc;
  const cpcDisplayName = rowData.cpcDisplayName as DisplayableCpc;

  if (cpcValue.separateConductor?.isUsed) {
    displayText += 'Separate';
    if (cpcValue.separateConductor?.isAuto) {
      displayText += ' (Auto)';
    } else {
        const sizeValue = cpcDisplayName?.separateConductorSizeDisplayName;
      if (sizeValue) {
        displayText += ` (${sizeValue})`;
      }
    }
  }

  if (cpcValue.integralConductor?.isUsed) {
    displayText += 'Integral';
  }

  if (cpcValue.armouredConductor?.isUsed) {
    displayText += ',Armoured';
  }

  if (cpcValue.earthConductor?.isUsed) {
    displayText += ',Earth';
  }

  if (cpcValue.sheathedConductor?.isUsed) {
    displayText += ',Sheathed';
  }

  if (cpcValue.metallicTrunking?.isUsed) {
    displayText += ',Metallic Trunking';
  }

  if (cpcValue.metallicConduit?.isUsed) {
    displayText += ',Metallic Conduit';
  }

  return displayText.replace(/^,/, ''); // Remove leading ',' if present
}

// This function compares the current CPC data with the new CPC data and formulates a patch object that only includes the properties that have been updated. It checks each CPC type (separate conductor, integral conductor, armoured conductor, earth conductor, sheathed conductor, metallic trunking, metallic conduit) and if it is marked as "used" in the current data, it updates that property in the patch with the value from the new data. If a particular CPC type is not marked as "used", it will not be included in the patch, even if there are changes in the new data for that type. This allows for partial updates to the CPC data without overwriting unchanged properties.

// export function formulateCpcPatch(currentCpcData: Cpc, newCpcData: Cpc) : Cpc | null {

//   var patch: Cpc = {};
  
//   // No new data
//   if(!newCpcData){
//     return currentCpcData;
//   }

//   // No old/current data, so we take all the new data as the patch.
//   if(!currentCpcData){
//     return newCpcData;
//   }

//   if(currentCpcData.separateConductor?.isUsed){
//     patch.separateConductor = newCpcData.separateConductor;
//   }

//   if(currentCpcData.integralConductor?.isUsed){
//     patch.integralConductor = newCpcData.integralConductor;
//   }

//   if(currentCpcData.armouredConductor?.isUsed){
//     patch.armouredConductor = newCpcData.armouredConductor;
//   }

//   if(currentCpcData.earthConductor?.isUsed){
//     patch.earthConductor = newCpcData.earthConductor;
//   } 

//   if(currentCpcData.sheathedConductor?.isUsed){ 
//     patch.sheathedConductor = newCpcData.sheathedConductor;
//   }

//   if(currentCpcData.metallicTrunking?.isUsed){
//     patch.metallicTrunking = newCpcData.metallicTrunking;
//   }

//   if(currentCpcData.metallicConduit?.isUsed){
//     patch.metallicConduit = newCpcData.metallicConduit; 
//   }

//   return patch;

// }

export function formulateCpcPatch(currentCpcData: Cpc, newCpcData: Cpc, cpcOptions: CpcOptions) : Cpc | null {

  var patch: Cpc = {};
  
  // No new data
  if(!newCpcData){
    return currentCpcData;
  }

  // No options so return the new data as patch (this is a fallback and should not normally happen since options should always be present when editing)
  if(!cpcOptions){
    return newCpcData;
  }

  if(cpcOptions.separateConductor?.isUsed.available){
    patch.separateConductor = newCpcData.separateConductor;
  }

  if(cpcOptions.integralConductor?.isUsed.available){
    patch.integralConductor = newCpcData.integralConductor;
  }

  if(cpcOptions.armouredConductor?.isUsed.available){
    patch.armouredConductor = newCpcData.armouredConductor;
  }

  if(cpcOptions.earthConductor?.isUsed.available){
    patch.earthConductor = newCpcData.earthConductor;
  } 

  if(cpcOptions.sheathedConductor?.isUsed.available){ 
    patch.sheathedConductor = newCpcData.sheathedConductor;
  }

  if(cpcOptions.metallicTrunking?.isUsed.available){
    patch.metallicTrunking = newCpcData.metallicTrunking;
  }

  if(cpcOptions.metallicConduit?.isUsed.available){
    patch.metallicConduit = newCpcData.metallicConduit; 
  }

  return patch;

}
