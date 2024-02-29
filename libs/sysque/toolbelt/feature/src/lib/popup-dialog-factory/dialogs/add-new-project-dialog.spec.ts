import { AddNewSpecificationComponent } from "../../components/sysque-add-new-specification/add-new-specification.component";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { AddNewProjectDialog } from "./add-new-project-dialog";


describe('AddNewProjectDialog', () => {
    let addNewProjectDialog: AddNewProjectDialog;
    let sysquePopupConfig: SysquePopupConfig;

    beforeEach(() => {
        addNewProjectDialog = new AddNewProjectDialog();
        sysquePopupConfig = {} as SysquePopupConfig;
    });

    it('should create an instance of AddNewSpecificationComponent', () => {
        addNewProjectDialog.create(sysquePopupConfig);

        expect(sysquePopupConfig.component).toEqual(AddNewSpecificationComponent);
    });

    it('should set the correct properties for SysquePopupConfig', () => {
        addNewProjectDialog.create(sysquePopupConfig);

        expect(sysquePopupConfig.dragEnabled).toEqual(true);
        expect(sysquePopupConfig.visible).toEqual(true);
        expect(sysquePopupConfig.width).toEqual(360);
        expect(sysquePopupConfig.height).toEqual(214);
        expect(sysquePopupConfig.componentTitle).toEqual('Add Project');
        expect(sysquePopupConfig.hideOnOutsideClick).toEqual(false);
        expect(sysquePopupConfig.showCloseButton).toEqual(true);
    });
});