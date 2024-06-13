import { Injectable } from "@angular/core";
import { accessTokenConstant } from "libs/electricaldomain/common/data-access/src/lib/common.models";


@Injectable(
    { providedIn: 'root' }
)

export class ElectricalDomainAuthService {
    getAccessToken(): string | null {
        return localStorage.getItem(accessTokenConstant);
    }
}
