import { Injectable } from '@angular/core'
import { Location } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { EstimatingEntity } from '../data/EstRec'
import { WindowProvider } from '../../../../common/utilities/WindowProvider';
import { MessageService } from '../../../../common/messaging/MessageService'
import { AddItemToEstimateMessages} from '../Messages'


@Injectable({ providedIn: "root" })
export class AddItemToEstimate {
    private _failedToAddItems: FailedToAdd[];
    private _pendingIncompleteItems: EstimatingEntity[];

    constructor(
        private _httpClient: HttpClient,
        private _messageService: MessageService,
        private _window: WindowProvider,
        private _location: Location) {

        this._pendingIncompleteItems = [];

        // TODO come up with a way to retry failed adds
        this._failedToAddItems = [];
    }

    public get pendingIncompleteItems(): EstimatingEntity[] {
        return this._pendingIncompleteItems;
    }

    public itemIsIncompletePending(entity: EstimatingEntity): boolean {
        if (this._pendingIncompleteItems.indexOf(entity) < 0)
            return false;

        return true;
    }

    private dateText(includeMilliSeconds: boolean = false): string {
        let dateText = new Date().toISOString().replace("T", " ");
        const trimTo = includeMilliSeconds ? "." : "Z";
        dateText = dateText.substr(0, dateText.indexOf(trimTo));

        return dateText;
    }

    public incompletePendingItemChanged(entity: EstimatingEntity): void {
        let found = this._pendingIncompleteItems.find((find) => find === entity);

        // if the given record is on the incomplete list, but it is complete, go ahead it add it
        if (found && !found.isIncomplete) {
            this._pendingIncompleteItems.remove(found);
            const entityToAdd = found as EstimatingEntity;
            setTimeout(
                () => {
                    let typeName = entity.getUserFriendlyTypeName();
                    const dateText = this.dateText();

                    console.log(`Resolving pending Add for ${typeName} with id of ${entity.id} on ${dateText}`);

                    this.addNewItem(entityToAdd);
                },
                0);
        }
    }

    private addRecordToServer(entity: EstimatingEntity, item: Object, success: (json: any) => void, failure: (error: any) => void) {
        const serverRoute = entity.serverRoute;
        const url = this._location.prepareExternalUrl(`api/${serverRoute}`);
        const dateText = this.dateText();

        console.log("About to 'post' a new item to " + serverRoute + " at " + dateText);

        this._httpClient.post(url, item).subscribe(
            data => {
                success(data);
            },
            error => {
                failure(error);
            }
        );
    }

    receiveNewRecordFromServer(entity: EstimatingEntity, idOriginal: number, dto: any) {
        const typeId: string = entity.typeId;
        const idNew = dto.id;
        const existing = entity.estimate == undefined ? null : entity.estimate.getEstRecByTypeAndId(typeId, idNew);
        entity.id = idOriginal;

        if (existing != undefined) {
            // It appears that the record we are adding to the server was added back to us via signal R while
            // we were waiting for the return from the POST.
            // We need to remove one or the other, easier to remove the one added by Signal R
            if (entity.estimate)
                entity.estimate.removeEstRecByTypeAndId(typeId, idNew);
        }

        const typeName = entity.getUserFriendlyTypeName();
        const dateText = this.dateText();

        const msg = `'Post' returned a newly created ${typeName} with id '${idNew}' at ${dateText}`;
        console.log(msg);

        // let the record know it's id changed (from a negaitve pseudo-id to a real id)
        entity.idChanged(idOriginal, idNew);

        // let anyone else who is interested know about th e id change
        this._messageService.sendMessage({
            id: "",
            type: AddItemToEstimateMessages.newDbItemCreated,
            content: {
                typeId: typeId,
                idOriginal: idOriginal,
                idNew: idNew
            }
        });
    }

    processErrorFromServer(entity: EstimatingEntity, error: any) {
        const tableName = entity.getUserFriendlyTypeName();
        const dateText = this.dateText();
        console.log("Failed add item '" + entity.id + "' to " + tableName + " at " + dateText + " : " + error);
        this._failedToAddItems.push (new FailedToAdd(entity, error));
    }

    addNewItem(entity: EstimatingEntity) {
        if (!entity)
            throw "addNewItem() needs a record!";

        if (entity.isIncomplete) {
            this._pendingIncompleteItems.push(entity);
        } else {
            const idOriginal = entity.id;
            const values = entity.createDictionaryForServer();
            this.addRecordToServer(
                entity,
                values,
                (dto: any) => {
                    this.receiveNewRecordFromServer(entity, idOriginal, dto);
                },
                (error: any) => {
                    this.processErrorFromServer(entity, error);
                });
        }
    }
}

class FailedToAdd {
    constructor(public entity: EstimatingEntity, public error: any) {

    }
}

