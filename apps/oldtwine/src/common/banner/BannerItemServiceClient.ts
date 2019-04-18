import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from "rxjs";
// TODO
//import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../common/serviceClients/EntityServiceClient';
import { BannerItemDto } from '../../common/dto/BannerItem'

@Injectable({ providedIn: "root" })
export class BannerItemServiceClient extends EntityServiceClient<BannerItemDto> {
    constructor(client: HttpClient, location: Location) {
        super("banneritems", "common", client, location);
    }

    getForUser(userId: string): Observable<BannerItemDto[]> {
        const requestTarget = `${this.baseRequestUri}/foruser/${userId}`;
        return this.getRequest(requestTarget);
    }
}
