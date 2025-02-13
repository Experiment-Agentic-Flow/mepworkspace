import { createAction, createActionGroup, emptyProps, props } from '@ngrx/store';
import { ApplyResponse, ElectricalConnectionType, MaxDisconnectionTimeMode } from '../../../../../common/data-access/src/lib/common.models';
import { LoadEntity, Loading, ViewLoad } from './load.models';

// export const initLoad = createAction('[Load Page] Init');
export const getLoadOptions = createAction('[Get Load Options]', props<{ projectId: string, loadId: string }>());
export const getLoadOptionsSuccess = createAction('[Load/API] Load Load Success', props<{ projectId: string, loadId: string, load: LoadEntity }>());
export const getLoadOptionsFailure = createAction('[Load/API] Load Load Failure', props<{ error: any }>());

export const updateLoadOptions = createAction('[Update Load Options]', props<{ projectId: string, loadId: string, load: ViewLoad, loadTypeChanged: boolean }>());
export const updateLoadOptionsSuccess = createAction('[Update Load Options] Success', props<{ load: LoadEntity }>());
export const updateLoadOptionsFailure = createAction('[Update Load Options] Failure', props<{ error: any }>());

export const applyLoadChanges = createAction('[Apply Load Changes]', props<{ projectId: string, loadId: string, load: ViewLoad }>());
export const applyLoadChangesSuccess = createAction('[Apply Load Changes] Success', props<{ applyResponse: ApplyResponse }>());
export const applyLoadChangesFailure = createAction('[Apply Load Changes] Failure', props<{ error: any }>());
export const emitLoadTriggeredEvents = createAction('[Emit Load Triggered Events]', props<{eventIds: string[]}>());
export const emitLoadTriggeredEventsSuccess = createAction('[Emit Load Triggered Events] Success');
export const emitLoadTriggeredEventsFailure = createAction('[Emit Load Triggered Events] Failure');

export const setLoadTypeId = createAction('[Set Load Type Id]', props<{ id: number }>());
export const setLoadTypeIsDomesticLighting = createAction('[Set Load Type IsDomesticLighting]', props<{ isDomesticLighting: boolean }>());
export const setLoadTypeLengthToFirstFitting = createAction('[Set Load Type LengthToFirstFitting]', props<{ lengthToFirstFitting: number }>());
export const setLoadTypeInstalledInLocationWhichRequiresAfdd = createAction('[Set Load Type InstalledInLocationWhichRequiresAfdd]', props<{ installedInLocationWhichRequiresAfdd: boolean }>());
export const setLoadTypeSocketIsForSpecificEquipment = createAction('[Set Load Type SocketIsForSpecificEquipment]', props<{ socketIsForSpecificEquipment: boolean }>());
export const setLoadTypeSocketUsedByInstructedOrSkilledPerson = createAction('[Set Load Type SocketUsedByInstructedOrSkilledPerson]', props<{ socketUsedByInstructedOrSkilledPerson: boolean }>());
export const setLoadTypeSocketUsedUnderSupervision = createAction('[Set Load Type SocketUsedUnderSupervision]', props<{ socketUsedUnderSupervision: boolean }>());
export const setLoadTypeSocketNotInDwelling = createAction('[Set Load Type SocketNotInDwelling]', props<{ socketNotInDwelling: boolean }>());

export const setTruePower = createAction('[Set Load True Power]', props<{ truePower: number }>());
export const setCurrent = createAction('[Set Load Current]', props<{ current: number }>());
export const setPowerFactor = createAction('[Set Load Power Factor]', props<{ powerFactor: number }>());
export const setThirdHarmonic = createAction('[Set Load Third Harmonic]', props<{ thirdHarmonic: number }>());
export const setLoading = createAction('[Set Loading settings]', props<{ loading: Loading }>());
export const setLoadName = createAction('[Set Load name]', props<{ loadName: string }>());
export const setConnectionType = createAction('[Set Load Connection Type]', props<{connectionType: ElectricalConnectionType}>());
export const getIs30mARcdRequired = createAction('[Get Is 30 mA Rcd Required]');
export const getIs30mARcdRequiredSuccess = createAction('Get Is 30 mA Rcd Required Success', props<{ is30mARcdRequired: boolean | null | undefined }>());
export const getIs30mARcdRequiredFailure = createAction('Get Is 30 mA Rcd Required Failure', props<{ error: any }>());

export const getIsAfddRequired = createAction('[Get Is Afdd Required]');
export const getIsAfddRequiredSuccess = createAction('Get Is Afdd Required Success', props<{ isAfddRequired: boolean | null | undefined }>());
export const getIsAfddRequiredFailure = createAction('Get Is Afdd Required Failure', props<{ error: any }>());

export const setMaxDisconnectionTimeMode = createAction('[Set Load Max Disconnection Time Mode]', props<{ maxDisconnectionTimeMode: MaxDisconnectionTimeMode }>());
export const setDisconnectionTime = createAction('[Set Load Disconnection Time]', props<{ disconnectionTime: number }>());

export const setDiversityFactor = createAction('[Set Load Diversity Factor]', props<{ diversityFactor: number }>());
export const setIsDuty = createAction('[Set Load Is Duty]', props<{ isDuty: boolean }>());

export const setMaxCableSize = createAction('[Set Load Max Cable Size]', props<{ maxCableSize: number | null }>());

export const setLimitPercentage = createAction('[Set Load Voltage Drop Limit Percentage]', props<{ limitPercentage: number }>());
export const setUseGlobalLimit  = createAction('[Set Load Voltage Drop Use Global Limit]', props<{ useGlobalLimit : boolean }>());

export const calculateTruePower = createAction('[Calculate Load True Power]');
export const calculateTruePowerSuccess = createAction('[Calculate Load True Power Success]', props<{ truePower: number }>());
export const calculateTruePowerFailure = createAction('[Calculate Load True Power Failure]', props<{ error: any }>());

export const calculateCurrent = createAction('[Calculate Load Current]');
export const calculateCurrentSuccess = createAction('[Calculate Load Current Success]', props<{ current: number }>());
export const calculateCurrentFailure = createAction('[Calculate Load Current Failure]', props<{ error: any }>());

// =======================================================================================================================================

// export const DetailsActions = createActionGroup({
//     source: 'Details Settings',
//     events: {
//         'Details Valid': props<{ validationGroup:string, controlName: string }>(),
//         'Details Invalid': props<{ validationGroup:string, controlName: string }>(),
//     }
// });
// export const ConnectionActions = createActionGroup({
//     source: 'Connection Settings',
//     events: {
//         'Connection Valid': props<{ validationGroup:string, controlName: string }>(),
//         'Connection Invalid': props<{ validationGroup:string, controlName: string }>(),
//     }
// });
// export const VoltageDropActions = createActionGroup({
//     source: 'Voltage Drop Settings',
//     events: {
//         'Voltage Drop Valid': props<{ validationGroup:string, controlName: string }>(),
//         'Voltage Drop Invalid': props<{ validationGroup:string, controlName: string }>(),
//     }
// });
// export const LegacyActions = createActionGroup({
//     source: 'Legacy Settings',
//     events: {
//         'Legacy Valid': emptyProps(),
//         'Legacy Invalid': emptyProps(),
//     }
// });

export const validityChecked = createAction(
    '[Load Settings] Validity Checked',
     props<{ isValid: boolean, validationSection:string, validationGroup:string, validationName: string }>()
);
