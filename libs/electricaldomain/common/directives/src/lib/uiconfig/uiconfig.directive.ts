import { Directive, Inject, Input, OnDestroy, OnInit, Optional, TemplateRef, ViewContainerRef } from '@angular/core';
import { UiConfigReaderService } from '../services/uiconfigreader.services';
import { Observable, Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { customerConfigRoute, UICONFIG_TOKEN } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { LoadedUiConfig, ProviderUiConfig, UiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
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
    @Optional() @Inject(UICONFIG_TOKEN) private uiConfig : ProviderUiConfig[] ) {
    this.configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
    let v1 = toSignal(this.resolveLoader(this.uiConfig, this.configKey));
  }

  ngOnInit() {
    if (this.configKey === "" || !this.key) {
      this.addTemplate();
    } else {
      // const loader = import(`./../../assets/i18n/uiConfig/${this.configKey}.json`)
      //               .then(x => x.default ? x.default : x)
      //               .catch((error) => console.log("Loading Failed. Error:", error));

      // this.subs$ = this.resolveLoader(this.uiConfig, this.configKey).subscribe(() => {
      //   const uiConfig = this.service.getUiConfig(this.key);
      //   uiConfig.visible ? this.addTemplate() : this.clearTemplate();
      // });
      // let v1 = toSignal(this.resolveLoader(this.uiConfig, this.configKey));
        const uiConfig = this.service.getUiConfig(this.key);
        uiConfig.visible ? this.addTemplate() : this.clearTemplate();
    }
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

  private resolveLoader(provider: ProviderUiConfig[], client: string) : Observable<LoadedUiConfig>{
    return this.service.load(client, provider.find(x => x.client === client)!.loader); //TODO: Add better undefined check
    //return this.service.reinitialize(client, provider.find(x => x.client === client)!.loader); //TODO: Add better undefined check
  }

  // private resolveLoader(provider: ProviderUiConfig[], client: string) : Observable<LoadedUiConfig>{
  //   //return this.service.load(client, provider.find(x => x.client === client)!.loader); //TODO: Add better undefined check
  //   return this.service.reinitialize(client, provider.find(x => x.client === client)!.loader); //TODO: Add better undefined check
  // }

}
