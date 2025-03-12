import { Directive, inject, Input, OnDestroy, OnInit, TemplateRef, ViewContainerRef } from '@angular/core';
import { UiConfigReaderService } from '../services/uiconfigreader.services';
import { HashMap } from '@ngneat/transloco';
import { LoadedUiConfig, UiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of, Subscription, tap } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { customerConfigRoute } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

type ConfigCtx = (key: string) => any;
interface ViewContext {
  $implicit: ConfigCtx;
}

@Directive({
  selector: '[uiconfig]',
  standalone: true,
})

export class UiconfigDirective implements OnInit, OnDestroy {

  private tpl = inject<TemplateRef<any>>(TemplateRef, {
    optional: true,
  });
  private vcr = inject(ViewContainerRef);
  private subs$: Subscription = new Subscription;
  private configKey : string;

  @Input('uiconfig') key: string | undefined;

  constructor(route: ActivatedRoute, private service : UiConfigReaderService) {
    this.configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
  }

  ngOnInit() {
    if(this.configKey === "" || !this.key){
      this.addTemplate();
    }
    const loader = import(`./../../assets/i18n/uiConfig/${this.configKey}.json`).then(x => x.default ? x.default : x);
    this.subs$ = (this.service.load(this.configKey, loader)).subscribe(() => {
      const uiConfig = this.service.getUiConfig(this.key);
      uiConfig.visible ? this.addTemplate() : this.clearTemplate();
    });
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
}
