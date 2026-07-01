import { CalculationBaseType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { AssemblyItem } from "@hcworkspace/hcui/takeoff/assemblies/model";
import { createAction, props } from "@ngrx/store";

export const assemblyLibraryItemAdded = createAction(
    '[Assembly Takeoff] Library Item Added',
    props<{ itemId: string; catalog: string }>()
  );

  export const assemblyFavoriteItemAdded = createAction(
    '[Assembly Takeoff] Favorite Item Added',
    props<{ itemId: string; catalog: string }>()
  );

  export const assemblyCustomItemAdded = createAction(
    '[Assembly Takeoff] Custom Item Added',
    props<{ item: AssemblyItem  }>()
  );

  export const assemblyAdded = createAction(
    '[Assembly Takeoff] Assembly Added',
    props<{ itemId: string; catalog: string }>()
  );

  export const assemblyItemDeleted = createAction(
    '[Assembly Takeoff] Assembly Item Deleted',
    props<{ assemblyItemId: string }>()
  );

  export const assemblyItemHowOftenChanged = createAction(
    '[Assembly Takeoff] Assembly Item How Often Changed',
    props<{ assemblyItemId: string; frequency: number }>()
  );

  export const assemblyItemHowManyChanged = createAction(
    '[Assembly Takeoff] Assembly Item How Many Changed',
    props<{ assemblyItemId: string; count: number }>()
  );

  export const assemblyItemMeasureTypeChanged = createAction(
    '[Assembly Takeoff] Assembly Item Measure Type Changed',
    props<{ assemblyItemId: string; measureType: ItemMeasureType }>()
  );

  export const assemblyItemCalculationBaseChanged = createAction(
    '[Assembly Takeoff] Assembly Item Calculation Base Changed',
    props<{ assemblyItemId: string; calculationBase: CalculationBaseType }>()
  );

  export const addedAssemblyItemDetailsLoaded = createAction(
    '[Assembly Takeoff] Added Assembly Item Details Loaded',
    props<{ item: AssemblyItem[] }>()
  );

  export const addedStageItemDetailsLoaded = createAction(
    '[Assembly Takeoff] Added Stage Item Details Loaded',
    props<{ items: AssemblyItem[] }>()
  );
