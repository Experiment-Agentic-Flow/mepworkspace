import { ActivatedRoute } from "@angular/router"
import { ProjectFolderTypes } from "./dto/ProjectFolderTypes"
import { ConnectFolderItemDto } from "./dto/ConnectFolderItem"
import { ProjectDto } from "./dto/Project"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { TextInputLogic } from "../../common/components/TextInputLogic"
import { DropdownItem } from "../../common/components/BaseDropdown"
import { StringPair } from "./StringPair"
import { SortingColumnHeadersLogic } from "../../common/components/SortingColumnHeaderComponent";

export class ConnectFolderItemWrapper {
    item: ConnectFolderItemDto;
    // name may be different than item's
    name: string;
    action: string;
    icon: string;
    descriptionLogic: TextInputLogic;

    constructor(cfItem: ConnectFolderItemDto) {
        this.item = cfItem;
        this.name = Object.throwIfUndefined(cfItem.name);
        this.action = "";
        this.icon = this.getIconName(cfItem.itemType);
        this.descriptionLogic = new TextInputLogic();
        this.descriptionLogic.setInitialValue(cfItem.description ? cfItem.description : "");
    }

    isFile() {
        return this.item.itemType === ProjectFolderTypes.File;
    }

    // itemType can't be Unknown
    private getIconName(itemType?: ProjectFolderTypes): string {
        if (itemType === ProjectFolderTypes.EstimateFolder)
            return "common:estimatetmp";
        else if (itemType === ProjectFolderTypes.File)
            return "common:filetmp";
        else
            return "common:foldertmp";
    }
}

export class FolderLogicI18N {
    genericFolder: string;
    dupName: string;
    invalidName: string;
}

export class FolderLogic {
    projectId: number;
    isPersonal = false;
    folderId: string;
    i18n: FolderLogicI18N;
    columnHeadersLogic: SortingColumnHeadersLogic<ConnectFolderItemWrapper>;

    constructor() {
        let fieldNameName = "name";
        this.columnHeadersLogic = new SortingColumnHeadersLogic<ConnectFolderItemWrapper>();
        this.columnHeadersLogic.addSort(fieldNameName);
    }

    routeChanged(route: ActivatedRoute) {
        this.projectId = parseInt(route.snapshot.params["projectId"]);
        const id = route.snapshot.params["folderId"];
        this.folderId = id ? id : "";
        // Clear items since the logic is shared between components
        this.items.clear();
    }

    // Folder items
    items: ConnectFolderItemWrapper[] = [];

    removeItem(id: string) {
        const item = this.items.mustFind(i => i.item.id === id);
        this.items.remove(item);
    }

    folderCreated(cfItem: ConnectFolderItemDto) {
        const wrapper = new ConnectFolderItemWrapper(cfItem);
        wrapper.action = `folders/${cfItem.id}`;
        this.items.push(wrapper);
    }

    validateName(name: string): string {
        if (this.items.any(i => i.name.toUpperCase() == name.toUpperCase()))
            return this.dupName;

        let invalid = false;
        for (let i = 0; i < FolderLogic.invalidChars.length; i++) {
            if (name.indexOf(FolderLogic.invalidChars[i]) != -1) {
                invalid = true;
                break;
            }
        }
        return invalid ? this.invalidName : "";
    }

    // Breadcrumbs
    breadcrumbItems: StringPair[] = [];

    createBreadcrumbs(project: ProjectDto, parents?: any[], currentFolderName?: string) {
        this.breadcrumbItems.clear();

        let item = new StringPair();
        item.text = "Projects";// this might get overriden

        this.breadcrumbItems.push(item);

        if (parents) {
            for (let i = 0; i < parents.length; i++) {
                item = new StringPair();
                this.breadcrumbItems.push(item);

                const parent = parents[i];
                item.text = parent.name;
                item.value = `/projects/${project.id}/folders/${parent.id}`;
            }
        }

        if (currentFolderName) {
            this.breadcrumbItems[0].value = `/projects/${project.id}`;

            const bi = new StringPair();
            bi.text = currentFolderName;
            this.breadcrumbItems.push(bi);
        }
    }

    // Menu items; array of key-text tuples
    menuItems: DropdownItem[] = [];

    addFolderPopup() {
        // In ProjectButtonsComponent.html
        const item = new DropdownItem(this.i18n.genericFolder);
        item.action = () => $("#createFolderModal").show();
        this.addMenuItem(item);
    }

    addMenuItem(item: DropdownItem) {
        this.menuItems.push(item);
    }

    createFolder(client: ProjectServiceClient) {
        client.createFolder(this.projectId, this._folderName, this.folderId).subscribe(
            data => {
                this.folderCreated(data as ConnectFolderItemDto);
                this.cancelSubmit();
            },
            error => {
                FolderLogic.onFolderCreateRenameError(true, this._folderName, error, client);
            }
        );
    }

    // Folder name to create/rename
    private _folderName = "";
    get folderName() { return this._folderName; }
    set folderName(value: string) {
        this._folderName = value.trim();
        this.nameError = this._folderName.length > 0 ? this.validateName(this._folderName) : "";
    }

    nameError = "";

    get canSubmit() {
        return this._folderName && this.nameError.length == 0;
    }

    cancelSubmit() {
        this._folderName = "";
        this.nameError = "";
        const m = $("#createFolderModal");
        m.hide();
    }

    // Texts
    nomenclature = {
        //projectInventory: "Project Inventory",
        //personalWorkspace: "Personal Workspace",
        folder: "Folder"
    }

    // Must match server's
    private static readonly invalidChars = ":/?\|&*<>\"".split('');
    // LOC: Server side also has them
    private get dupName()
    {
        return this.i18n.dupName;
    }

    private get invalidName()
    {
        const temp = this.i18n.invalidName;
        return temp.replace("[[0]]", FolderLogic.invalidChars.toString());
    }

    static onFolderCreateRenameError(create: boolean, folderName, error, client: ProjectServiceClient)
    {
        // Server may serialize ServiceError in error.error
        if (error.error && error.error.ErrorMessage)
            alert(error.error.ErrorMessage);
        const msg = `Error ${create ? "creating" : "renaming"} folder: ${folderName}`;
        client.logError(msg, error);
    }
}
