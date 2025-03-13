import { Directive, Input, OnDestroy, OnInit, TemplateRef, ViewContainerRef } from '@angular/core';
import { UiConfigReaderService } from '../services/uiconfigreader.services';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { customerConfigRoute } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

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
    private vcr: ViewContainerRef) {
    this.configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
  }

  ngOnInit() {
    if (this.configKey === "" || !this.key) {
      this.addTemplate();
    } else {
      const loader = import(`./../../assets/i18n/uiConfig/${this.configKey}.json`)
                    .then(x => x.default ? x.default : x)
                    .catch((error) => console.log("Loading Failed. Error:", error));

      this.subs$ = (this.service.load(this.configKey, loader)).subscribe(() => {
        const uiConfig = this.service.getUiConfig(this.key);
        uiConfig.visible ? this.addTemplate() : this.clearTemplate();
      });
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
}
