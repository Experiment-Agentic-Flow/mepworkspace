import { Directive, Inject, Input, OnDestroy, OnInit, Optional, TemplateRef, ViewContainerRef } from '@angular/core';
import { UiConfigReaderService } from '../services/uiconfigreader.services';
import { Observable, of, Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { customerConfigRoute, UICONFIG_TOKEN } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { LoadedUiConfig, ProviderUiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { toSignal } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[uiconfig]',
  standalone: true,
})

export class UiconfigDirective implements OnInit, OnDestroy {

  private subs$: Subscription = new Subscription;
  private configKey: string;

  @Input('uiconfig') key: string | undefined;

  constructor(route: ActivatedRoute,
    private service: UiConfigReaderService,
    private tpl: TemplateRef<any>,
    private vcr: ViewContainerRef,
    @Optional() @Inject(UICONFIG_TOKEN) private uiConfig: ProviderUiConfig[]) {
    this.configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
    if (this.configKey.length > 0) {
      //Force the service to load the configs synchronously
      toSignal(this.loadDependencies(this.getProviderConfigs(this.uiConfig), this.configKey));
    }
  }

  ngOnInit() {
    if (this.configKey === "" || !this.key) {
      this.addTemplate();
    } else {
      if (this.service.initialized) {
        this.handleTemplateVisibility();
      } else {
        //Fallback mechanism to load the configs at this point.
        this.subs$ = this.loadDependencies(this.getProviderConfigs(this.uiConfig), this.configKey).subscribe(() => {
          this.handleTemplateVisibility();
        });
      }
    }
  }

  private handleTemplateVisibility() {
    const uiConfig = this.service.getUiConfig(this.key);
    uiConfig.visible ? this.addTemplate() : this.clearTemplate();
  }

  private getProviderConfigs(configs: ProviderUiConfig[]) {
    if (configs && configs.length > 0) {
      return configs;
    }

    //If no configs have been provided try to provide a fallback loader.
    const loader = import(`./../../assets/i18n/uiConfig/${this.configKey}.json`)
      .then(x => x.default ? x.default : x)
      .catch((error) => console.log("Loading Failed. Error:", error));
    return [{ client: this.configKey, loader: loader, alias: "" }];
  }

  private addTemplate() {
    this.vcr.clear();
    this.vcr.createEmbeddedView(this.tpl!);
  }

  private clearTemplate() {
    this.vcr.clear();
  }

  ngOnDestroy(): void {
    this.subs$.unsubscribe();
  }

  private loadDependencies(provider: ProviderUiConfig[], client: string): Observable<LoadedUiConfig> {
    if (client.length > 0) {
      const clientUiProvider = provider.find(x => x.client === client);
      if (clientUiProvider !== undefined) {
        return this.service.load(client, clientUiProvider.loader); //TODO: Add better undefined check  
      }
    }
    return of({});
  }
}