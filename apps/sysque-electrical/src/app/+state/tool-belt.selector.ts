import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ToolBeltState } from "./tool-belt.reducer";
import * as fromToolBeltReducer from './tool-belt.reducer';
import { ToolGroup } from "../../../../../libs/sysque/toolbelt/feature/src/lib/models/tool-item-group";

export const selectElectricalToolBeltState = createFeatureSelector<ToolBeltState>(fromToolBeltReducer.toolBeltFeatureKey);

export const selectToolBeltItems = createSelector(selectElectricalToolBeltState, (state) => filterForElectrical(state.accordionGroups));


export function filterForElectrical(toolItemGroups: ToolGroup[]): ToolGroup[] {
    return toolItemGroups.filter(t=> t.apps.includes('Electrical'));
}
