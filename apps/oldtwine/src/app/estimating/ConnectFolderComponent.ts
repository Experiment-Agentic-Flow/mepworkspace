import { Component, Input } from "@angular/core"
import { ActivatedRoute } from "@angular/router"
import { Key } from "wijmo/wijmo"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { EstimateServiceClient } from "./serviceClients/EstimateServiceClient"
import { ProjectFolderTypes } from "./dto/ProjectFolderTypes"
import { ConnectFolderItemDto } from "./dto/ConnectFolderItem"
import { ConnectFolderItemWrapper, FolderLogic, FolderLogicI18N } from "./FolderLogic"
import { LocalizationManager } from "../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"
import { DropdownItem } from "../../common/components/BaseDropdown"
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";

@Component({
    selector: 'connect-folder',
    templateUrl: './ConnectFolderComponent.html',
    styleUrls: [
        "./ConnectFolderComponent.css"
    ]
})

export class ConnectFolderComponent {
    @Input() folderLogic: FolderLogic;
    sortColumn: string;
    sortMode: boolean;
    cancelDelete: boolean;
    loadingModal = $("#deleteItemModal");
    menuItems: DropdownItem[] = [];
    public consts = connectFolderConsts;
    getElementText = LocalizationManager.getElementText;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly client: ProjectServiceClient,
        private readonly estimateClient: EstimateServiceClient,
        public readonly dateTimeFormats: DateTimeFormats) {
        this.sortMode = true;
        this.cancelDelete = false;
        this.sortColumn = "modifiedOn";
    }

    ngOnInit() {
        this.folderLogic.i18n = {
            genericFolder: LocalizationManager.getElementText("Generic_Folder"),
            dupName: LocalizationManager.getElementText("FolderLogic_DupName"),
            invalidName: LocalizationManager.getElementText("FolderLogic_InvalidName")
        };

        let di = new DropdownItem(LocalizationManager.getElementText("Generic_Rename"));
        di.key = "rename";
        this.menuItems.push(di);

        di = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
        di.key = MoreKeys.Delete;
        this.menuItems.push(di);
    }

    // itemType can't be Unknown
    private static getIconName(itemType?: ProjectFolderTypes): string {
        if (itemType == ProjectFolderTypes.EstimateFolder)
            return "common:estimatetmp";
        else if (itemType == ProjectFolderTypes.File)
            return "common:filetmp";
        else
            return "common:foldertmp";
    }

    isFile(folder: ConnectFolderItemDto) {
        return folder.itemType === ProjectFolderTypes.File;
    }

    moreClicked(key: string, cfItem: ConnectFolderItemDto) {
        if (key == "rename")
            this.rename(cfItem);
        else
            this.delete(cfItem);
    }

    canDelete(cfItem: ConnectFolderItemDto) {
        // TODO: Permission
        return true;
    }

    confirmDelete(cfItem: ConnectFolderItemDto): boolean {
        let msg: string;
        switch (cfItem.itemType) {
            case ProjectFolderTypes.File:
                msg = LocalizationManager.getElementText("ConnectFolderComponent_ConfirmDeleteFile");
                break;
            case ProjectFolderTypes.EstimateFolder:
                msg = LocalizationManager.getElementText("ConnectFolderComponent_ConfirmDeleteEstimate");
                break;
            default:
                msg = LocalizationManager.getElementText("ConnectFolderComponent_ConfirmDeleteFolder");
                break;
        }
        return confirm(msg);
    }

    delete(cfItem: ConnectFolderItemDto) {
        // TODO: Right logic to use snackbar
      this.delay(8500).then(any => {
            const itemId = Object.throwIfUndefined(cfItem.id);
            if (!this.cancelDelete) {
                switch (cfItem.itemType) {
                case ProjectFolderTypes.File:
                    this.client.deleteFile(this.folderLogic.projectId, itemId).subscribe(
                        data => this.folderLogic.removeItem(itemId),
                        error => this.client.logError(`Error deleting file: ${itemId}`, error)
                    );
                    break;
                case ProjectFolderTypes.EstimateFolder:
                    // Deleting an estimate will delete its folder
                    this.estimateClient.delete(Object.throwIfUndefined(cfItem.estimateId)).subscribe(
                        data => this.folderLogic.removeItem(itemId),
                        error => this.client.logError(`Error deleting estimate: ${itemId}`, error)
                    );
                    break;
                default:
                    this.client.deleteFolder(this.folderLogic.projectId, itemId).subscribe(
                        data => this.folderLogic.removeItem(itemId),
                        error => this.client.logError(`Error deleting folder: ${itemId}`, error)

                    );
                    break;
                }
            }
           this.cancelDelete = false;
     });
      setTimeout(function() {
          $('#datadismiss').click();
        },10000);
    }

    datadismiss() {
    }

    undo() {
        this.cancelDelete = true;
    }

    // Rename an item
    rename(cfItem: ConnectFolderItemDto) {
        // TODO: Permission
        this.renameItem = cfItem;
        $("#renameItemModal").show();
    }

    cancelRename() {
        this.renameItem = undefined;
        this.folderLogic.folderName = "";
        this.folderLogic.nameError = "";
        $("#renameItemModal").hide();
    }

    renameItem?: ConnectFolderItemDto;
    get currentName(): string {
        if (this.renameItem == undefined)
            return "";
        if (this.renameItem.itemType == ProjectFolderTypes.EstimateFolder)
            return Object.throwIfUndefined(this.renameItem.estimateName);
        else
            return Object.throwIfUndefined(this.renameItem.name);
    }

    saveName() {
        const item = Object.throwIfUndefined(this.renameItem);
        const connectId = Object.throwIfUndefined(item.id);

        if (item.itemType == ProjectFolderTypes.EstimateFolder) {
            this.estimateClient.update(Object.throwIfUndefined(item.estimateId), { name: this.folderLogic.folderName }).subscribe(
                () => this.renameSuccess(),
                error => this.client.logError(`Error renaming estimate ${item.estimateName}`, error)
            );
        } else {
            this.client.updateItemName(this.folderLogic.projectId, connectId, this.folderLogic.folderName).subscribe(
                () => this.renameSuccess(),
                error => {
                    FolderLogic.onFolderCreateRenameError(false, item.name, error, this.client);
                }
            );
        }
    }

    private renameSuccess() {
        if (this.renameItem) {
            const item = this.folderLogic.items.mustFind(i => i.item == this.renameItem);
            item.name = this.renameItem.name = this.folderLogic.folderName;
        }

        this.cancelRename();
    }

    // Description
    /*
    private currentDesc?: string;

    isCurrentDesc(item: ConnectFolderItemDto): boolean {
        return this.currentDesc === item.id;
    }

    onDescClick(item: ConnectFolderItemDto) {
        this.currentDesc = item.id;
    }

    onDescKeyDown(event: KeyboardEvent, item: ConnectFolderItemDto) {
        if (event.keyCode === Key.Enter) {
            this.saveDesc(item);
        } else if (event.keyCode === Key.Escape) {
            this.onDescCancel();
        }
    }

    onDescSave(item: ConnectFolderItemDto) {
        this.saveDesc(item);
    }

    onDescCancel() {
        this.currentDesc = undefined;
    }

    private saveDesc(item: ConnectFolderItemDto) {
        const connectId = Object.throwIfUndefined(item.id);
        const desc = Object.throwIfUndefined(item.description);
        const type = Object.throwIfUndefined(item.itemType);

        this.client.updateItemDesc(this.folderLogic.projectId, connectId, desc, type).subscribe(
            () => this.onDescCancel(),
            error => this.client.logError(`Error saving description for ${item.name}`, error)
        );
    }
    */

    public onDescriptionTextInputChanged(itemWrapper: ConnectFolderItemWrapper) {
        let item = itemWrapper.item;
        if (item.description != itemWrapper.descriptionLogic.value && itemWrapper.descriptionLogic.value != undefined) {
            const connectId = Object.throwIfUndefined(item.id);
            const type = Object.throwIfUndefined(item.itemType);
            const desc = Object.throwIfUndefined(itemWrapper.descriptionLogic.value);

            this.client.updateItemDesc(this.folderLogic.projectId, connectId, desc, type).subscribe(
                () => { item.description = itemWrapper.descriptionLogic.value; },
                error => this.client.logError(`Error saving description for ${item.name}`, error)
            );
        }
    }

    // Sorting

    sortCFolderItems(key, order) {
        console.log("Sort key pressed");
        this.sortColumn = key;
        if ((this.sortMode && order === "asc") || (!this.sortMode && order === "desc")) {
            this.sortMode = !this.sortMode;
        } else {
            if (order === "asc")
                this.sortMode = true;
            else
                this.sortMode = false;
        }
        this.sortCfItems(p => p[key], this.sortMode);

    }

    sortCfItems<T>(prop: (c: ConnectFolderItemDto) => T, order: true | false): void {
        this.folderLogic.items
            //this.cfItem.
            .sort((a, b) => {
                let propa: any;
                let propb: any;
                if (typeof prop(a.item) == "string" && prop(a.item) && prop(b.item)) {
                    propa = prop(a.item).toString().toLowerCase();
                    propb = prop(b.item).toString().toLowerCase();
                } else {
                    propa = prop(a.item);
                    propb = prop(b.item);
                }

                if (propa < propb)
                    return -1;
                if (propa > propb)
                    return 1;
                return 0;
            });

        if (!order) {
            this.folderLogic.items.reverse();
        }
    }

    async delay(ms: number) {
        await new Promise(resolve => setTimeout(() => resolve(), ms));
    }
}

export const connectFolderConsts = {
    maxLengths: {
        description: 150
    }
}

