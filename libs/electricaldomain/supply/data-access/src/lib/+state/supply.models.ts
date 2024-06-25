/**
 * Interface for the 'Supply' data
 */

import {Phase, SelectionOptions, BooleanOptions, NumberOptions, FaultLevelOptions, TtEarthingSettingsOptions, TnEarthingSettingsOptions, SystemEarthing, FaultLevels, TnEarthingSettings, TtEarthingSettings,
  PhaseConductorSizingMode, VoltageDropSettings, VoltageDropSettingsOptions,
  ElectricalConnectionType,
  SpecificPhase} from "../../../../../common/data-access/src/lib/common.models"
  
  export interface SupplyEntity {
    supplyId?: string; // Primary ID
    projectId?: string;
    name?: string;
    options? : SupplyOptions|null;
    currentState? : ViewSupply | null;
    loading?: boolean;
    applySuccess?: boolean;
    applyErrors?: Array<string>
  }
  
  export interface SupplyOptions{
      phase: SelectionOptions<Phase>;
      connectionType: SelectionOptions<ElectricalConnectionType>;
      specificPhase: SelectionOptions<SpecificPhase>;
      hasNeutral: BooleanOptions;
      numberInParallel: NumberOptions;
      nominalThreePhaseVoltage: NumberOptions;
      nominalSinglePhaseVoltage : NumberOptions;
      phaseFaultLevels: FaultLevelOptions;
      earthFaultLevels: FaultLevelOptions;
      ttEarthingSettings: TtEarthingSettingsOptions;
      tnEarthingSettings: TnEarthingSettingsOptions;
      frequency: SelectionOptions<number>;
      systemEarthing : SelectionOptions<SystemEarthing>;
      nonEditableProperties: string[];
      unrestrictedProperties: string[];
      phaseConductorSizingMode: SelectionOptions<PhaseConductorSizingMode>;
      voltageDropSettings : VoltageDropSettingsOptions;
  }
  
  export interface ViewSupply{
      id?: string;
      name?: string;
      discriminator?: string;
      description?: string;
      /** @deprecated Use {@link connectionType} and {@link specificPhase} instead. */
      phase?: Phase;
      connectionType?: ElectricalConnectionType;
      specificPhase?: SpecificPhase;
      hasNeutral?: boolean;
      numberInParallel?: number;
      nominalThreePhaseVoltage?: number;
      nominalSinglePhaseVoltage ?: number;
      frequency?: number;
      phaseFaultLevels?: FaultLevels | null
      earthFaultLevels?: FaultLevels | null
      systemEarthing?: SystemEarthing
      tnEarthingSettings?: TnEarthingSettings
      ttEarthingSettings?: TtEarthingSettings
      voltageDropSettings?: VoltageDropSettings
      output?: string
      phaseConductorSizingMode?: PhaseConductorSizingMode
  }
  
  // Class used for the [FromBody] request of the GetFaultLevels service.
  export interface GetFaultLevelsRequest extends FaultLevels{
    // The type: "Earth" for earth type or "Phase" for phase (line) type.
    type: string;
    //The property that is being changed by the user,
    //can be either Phase, NominalVoltage, FaultCurrent, PowerFactor, Ze, Re or Xe.
    changedProperty: string;
    // The phase: 1 for Single Phase or 3 for Three Phase.
    phase: number;
    // The Nominal Voltage in V.
    nominalVoltage: number;
  }