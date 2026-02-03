import { inject, Injectable } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { getBrowserCultureLang } from "@jsverse/transloco";
import { accessModeExternal, ElectricalDomainAuthService } from "../auth.services";
import { environment } from 'apps/electricaldomain/src/environments/environment';
import { ElectricalDomainGainSightUser } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { GainsightAccount } from "libs/shared/platform/gainsight/model/src/lib/models/gainsight-account";
import { AptrinsicService } from "libs/shared/platform/gainsight/util/src/lib/services/aptrinsic.service";
import { AuthorizationClaims } from "libs/shared/platform/mep-authenticate/data-access/src/lib/models/authorization-claims.model";
import { SessionToken } from "libs/shared/platform/mep-authenticate/data-access/src/lib/models/session-token.model";
import { TokenParserService } from 'libs/shared/platform/mep-authenticate/data-access/src/lib/services/token-parser.service';
import { filter, take } from "rxjs";
import { accessModeExternal, ElectricalDomainAuthService } from "../auth.services";
import { ClientAppInfo } from "../web-view-service";

@Injectable({ providedIn: 'root' })
export class GainsightHelperService {
    private readonly aptrinsicService = inject(AptrinsicService);
    private readonly electricalDomainAuthService = inject(ElectricalDomainAuthService);
    private readonly tokenParserService = inject(TokenParserService);
    private clientAppInfo?: ClientAppInfo;

    prepareGainsightWhenAccessModeExternal() {
        if (this.electricalDomainAuthService.getAccessMode() !== accessModeExternal) {
            return;
        }

        const accessToken = this.electricalDomainAuthService.getAccessToken();
        if (!accessToken) {
            return;
        }

        let userDetails: AuthorizationClaims;
        try {
            userDetails = this.tokenParserService.decodeJwtClaims(accessToken);
        } catch {
            return;
        }

        this.electricalDomainAuthService.clientAppInfo
        .pipe(
          filter((info) : info is ClientAppInfo => !!info),
          take(1),
          takeUntilDestroyed())
        .subscribe((clientAppInfo) => {
          this.clientAppInfo = clientAppInfo;
        });
        
        // Step 1: Initialize Gainsight
        this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);

        // Step 2: Identify User and Account
        let userFields = new ElectricalDomainGainSightUser();
        userFields.id = userDetails.sub || "";
        userFields.email = "unknown";
        userFields.lastName = "unknown";
        userFields.firstName = "unknown";
        userFields.isElectricalUser = true;
        userFields.isMechanicalUser = false;
        userFields.clientAppVersion = this.clientAppInfo?.AppVersion || "unknown";
        userFields.clientAppName = this.clientAppInfo?.AppName || "unknown";
        userFields.BrowserLanguage = getBrowserCultureLang();

        let accountDetails = new GainsightAccount();
        accountDetails.name = "unknown";

        this.aptrinsicService.aptrinsicIdentify(userFields, accountDetails);
    }

    identifyGainsightUser(sessionToken: SessionToken) {
        let userDetails: AuthorizationClaims;
        try {
            userDetails = this.tokenParserService.decodeJwtClaims(sessionToken.jwt);
        } catch {
            return;
        }

        let userFields = new ElectricalDomainGainSightUser();
        userFields.id = sessionToken.uuid;
        userFields.email = sessionToken.email;
        userFields.lastName = userDetails.family_name || "unknown";
        userFields.firstName = userDetails.given_name || "unknown";
        userFields.isElectricalUser = true;
        userFields.isMechanicalUser = false;
        userFields.BrowserLanguage = getBrowserCultureLang();
        userFields.clientAppVersion = this.clientAppInfo?.AppVersion || "unknown";
        userFields.clientAppName = this.clientAppInfo?.AppName || "unknown";
        let accountDetails = new GainsightAccount();
        const nameParts = [userDetails.given_name, userDetails.family_name].filter(
            part => !!part
        );
        accountDetails.name = nameParts.length > 0 ? nameParts.join(' ') : "unknown";

        this.aptrinsicService.aptrinsicIdentify(userFields, accountDetails);
    }
}