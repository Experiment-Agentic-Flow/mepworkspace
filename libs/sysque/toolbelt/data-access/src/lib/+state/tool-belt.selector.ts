import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ToolBeltState } from "./tool-belt.reducer";
import * as fromToolBeltReducer from './tool-belt.reducer';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { ToolGroup } from "libs/sysque/toolbelt/data-access/src";

export const selectElectricalToolBeltState = createFeatureSelector<ToolBeltState>(fromToolBeltReducer.toolBeltFeatureKey);

export const selectToolBeltItems = createSelector(selectElectricalToolBeltState, (state) => filterForElectrical(state.accordionGroups));


export function filterForElectrical(toolItemGroups: ToolGroup[]): ToolGroup[] {
    return toolItemGroups.filter(t=> t.apps.includes('Electrical'));
}

export const SelectSystemDef = createSelector(selectElectricalToolBeltState, (state) => state.systemDef.filter(s=>s.unit !== 'Metric'));
export const SelectHangerSpecifications = createSelector(selectElectricalToolBeltState, (state) => state.hangerSpecifications);
export const SelectSysquePopup= createSelector(selectElectricalToolBeltState, (state) => state.sysquePopup);


