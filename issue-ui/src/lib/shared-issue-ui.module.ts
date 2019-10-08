/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ModuleWithProviders, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FooterComponent } from './components/footer/footer.component';
import { HeaderComponent } from './components/header/header.component';
import { IssueOverviewComponent } from './components/issue-overview/issue-overview.component';
import { IssueUiComponent } from './components/issue-ui/issue-ui.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';

import { HttpClientModule, HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { IssueController } from './controllers/issue-controller';
import { EffectsModule } from '@ngrx/effects';
import { IssueUIEffects } from './+state/issue-ui.effects';
import { StoreModule } from '@ngrx/store';
import { reducerIssueUI } from './+state/issue-ui.reducers';

@NgModule({
  imports: [
    CommonModule,
    DxButtonModule,
    DxDataGridModule,
    HttpClientModule,
    EffectsModule.forFeature([IssueUIEffects]),
    StoreModule.forFeature('IssueUi', reducerIssueUI),
    EffectsModule.forRoot([IssueUIEffects]),
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ],
  declarations: [FooterComponent, HeaderComponent, IssueOverviewComponent, IssueUiComponent],
  exports: [IssueUiComponent]
})

export class SharedIssueUiModule {
  public static forRoot(issueController: Type<IssueController>): ModuleWithProviders {
    return {
      ngModule: SharedIssueUiModule,
      providers: [{provide: IssueController , useClass: issueController}]
    };
  }
}

export function HttpLoaderFactory(http: HttpClient): TranslateHttpLoader {
  return new TranslateHttpLoader(http, 'assets/i18n/', '.json');
}
