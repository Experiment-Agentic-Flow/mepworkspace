import { Directive, inject, Input, OnDestroy, OnInit, TemplateRef, ViewContainerRef } from '@angular/core';
import { LoadedUiConfig, UiConfigReaderService } from '../services/uiconfigreader.services';
import { HashMap } from '@ngneat/transloco';
import { UiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { of, Subscription, tap } from 'rxjs';

type ConfigCtx = (key: string) => any;
interface ViewContext {
  $implicit: ConfigCtx;
}

@Directive({
  selector: '[uiconfig]',
  standalone: true,
  providers: [
  ]
})
export class UiconfigDirective implements OnInit, OnDestroy {

  private service = inject(UiConfigReaderService);
  private tpl = inject<TemplateRef<any>>(TemplateRef, {
    optional: true,
  });
  private vcr = inject(ViewContainerRef);
  private memo = new Map<string, UiConfig>();
  private loadedUiConfig: LoadedUiConfig<any> = {};
  private subs$: Subscription = new Subscription;


  @Input('uiconfig') key: string | undefined;

  constructor() { }

  ngOnInit() {
    const loader = import(`./../../assets/i18n/uiConfig/nova.json`).then(x => x.default ? x.default : x);

    this.subs$ = this.service.load("nova", loader).subscribe(() => {
      const uiConfig = this.service.getUiConfig(this.key);
      uiConfig.visible ? this.addTemplate() : this.clearTemplate();
    });

    // if (this.key !== undefined) {
    //   console.log("key is ::: ", this.key);
    //   this.service.configs$.pipe(

    //   )
    //   this.subs$ = this.service.load("nova", loader).subscribe(() => {
    //     const uiConfig = this.service.getUiConfig(this.key);
    //     uiConfig.visible ? this.addTemplate() : this.clearTemplate();
    //   }

    //   );

    //   //   if (!this.memo.has(this.key)) {
    //   //     this.memo.set(this.key, this.service.getUiConfig(this.key));
    //   //   }
    //   //   const uiConfig = this.memo.get(this.key)!; //This key should exist at this point.
    //   //   uiConfig.visible ? this.addTemplate() : this.clearTemplate();
    //   // } else {
    //   //   //Show template by default if determinnation is not possible.
    //   //   this.addTemplate();
    // }
  }

  private addTemplate() {
    this.vcr.clear();
    this.vcr.createEmbeddedView(this.tpl!);
  }

  private clearTemplate() {
    this.vcr.clear();
  }

  ngOnDestroy(): void {
    this.memo.clear();
    this.subs$.unsubscribe();
  }
}
