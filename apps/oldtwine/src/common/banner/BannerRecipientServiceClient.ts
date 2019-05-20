import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from "rxjs";
// TODO
//import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../common/serviceClients/EntityServiceClient';
import { BannerRecipientDto } from '../../common/dto/BannerRecipient'
import { LegacyTwineConfigService, LegacyTwineConfig } from '../../legacyTwineConfig';

// Just for DI
@Injectable({ providedIn: "root" })
export class BannerRecipientServiceClient extends EntityServiceClient<BannerRecipientDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super("bannerrecipients", "common", client, location, legacyTwineConfig);
    }
}
