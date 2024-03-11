/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from "../models/sysque-popup-config";
import { AboutDialogCreator, ImportScheduleDialogCreator, PopupDialogCreator, CreateSystemDialogCreator,RenameSystemDialogCreator, RemoveSystemDialogCreator,
    PanelDataDialogCreator, ConfigurationLocationDialogCreator, PlaceCouplingDialogCreator, ConvertSystemDialogCreator, ApplyConduitIdDialogCreator, 
    ApplyEquipmentIdDialogCreator, AddFittingsDialogCreator, ElectricalSettingsDialogCreator, AnnotationSettingsDialogCreator, SpecificationSettingsDialogCreator, 
    AddFamilyInformationDialogCreator, AddFamilyInformationWithDiagramDialogCreator, SystemManagerDialogCreator, AddNewProjectDialogCreator 
} from "./popup-dialog.creator";
import { PopupDialog } from "./popup-dialog.interface";
import { GlobalConstants } from "../constants/global-constants";

export function createDialog(sysquePopupConfig: SysquePopupConfig, dialogName: string): PopupDialog {
    switch (dialogName) {
        
        case GlobalConstants.ABOUT_ELECTRICAL_NAME_DIALOG: return create(new AboutDialogCreator(), sysquePopupConfig);
        case GlobalConstants.IMPORT_SCHEDULE_NAME_DIALOG: return create(new ImportScheduleDialogCreator(), sysquePopupConfig);
        case GlobalConstants.CREATE_SYSTEM_NAME_DIALOG: return create(new CreateSystemDialogCreator(), sysquePopupConfig);
        case GlobalConstants.RENAME_SYSTEM_NAME_DIALOG: return create(new RenameSystemDialogCreator(), sysquePopupConfig);
        case GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG: return create(new RemoveSystemDialogCreator(), sysquePopupConfig);
        case GlobalConstants.APPLY_PANEL_DATA_NAME_DIALOG: return create(new PanelDataDialogCreator(), sysquePopupConfig);
        case GlobalConstants.CONFIGURATION_LOCATION_NAME_DIALOG: return create(new ConfigurationLocationDialogCreator(), sysquePopupConfig);
        case GlobalConstants.PLACE_COUPLING_DIALOG: return create(new PlaceCouplingDialogCreator(), sysquePopupConfig);
        case GlobalConstants.CONVERT_SYSTEM_DIALOG: return create(new ConvertSystemDialogCreator(), sysquePopupConfig);
        case GlobalConstants.APPLY_CONDUIT_ID_DIALOG: return create(new ApplyConduitIdDialogCreator(), sysquePopupConfig);
        case GlobalConstants.APPLY_EQUIPMENT_ID_DIALOG: return create(new ApplyEquipmentIdDialogCreator(), sysquePopupConfig);
        case GlobalConstants.ADD_FITTING_DIALOG: return create(new AddFittingsDialogCreator(), sysquePopupConfig);
        case GlobalConstants.ELECTRICAL_SETTINGS_DIALOG: return create(new ElectricalSettingsDialogCreator(), sysquePopupConfig);
        case GlobalConstants.ANNOTATION_SETTINGS_DIALOG: return create(new AnnotationSettingsDialogCreator(), sysquePopupConfig);
        case GlobalConstants.SPECIFICATION_SETTINGS_DIALOG: return create(new SpecificationSettingsDialogCreator(), sysquePopupConfig);
        case GlobalConstants.ADD_FAMILY_INFORMATION_DIALOG: return create(new AddFamilyInformationDialogCreator(), sysquePopupConfig);
        case GlobalConstants.ADD_FAMILY_INFORMATION_WITH_DIAGRAM_DIALOG: return create(new AddFamilyInformationWithDiagramDialogCreator(), sysquePopupConfig);
        case GlobalConstants.SYSTEM_MANAGER_DIALOG: return create(new SystemManagerDialogCreator(), sysquePopupConfig);
        case GlobalConstants.ADD_NEW_PROJECT_DIALOG: return create(new AddNewProjectDialogCreator(), sysquePopupConfig);

        default: return null;
    }
}
function create(creator: PopupDialogCreator, sysquePopupConfig: SysquePopupConfig) {
    return creator.createDialog(sysquePopupConfig);
}
