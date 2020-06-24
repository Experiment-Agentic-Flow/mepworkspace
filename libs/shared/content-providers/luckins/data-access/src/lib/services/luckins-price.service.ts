import { LuckinsItemPriceUpdate, LuckinsConfig } from "../..";
import { Observable } from "rxjs";
import { catchError } from "rxjs/operators";
import { Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { LuckinsHttpClientService } from "../http-client/luckins-http-client.service";
import { LogsFacade } from "@hcworkspace/logger";

export class LuckinsPriceUpdateService {
  constructor(
    @Inject(LuckinsConfig) private luckinsConfig: LuckinsConfig,
    private httpClient: HttpClient,
    private luckinsHttpClient: LuckinsHttpClientService
  ) {}
  
  
}