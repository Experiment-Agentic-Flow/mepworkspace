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
  /**
   * Creates the issue-ui module
   * @param issueController IssueController to use for callbacks
   * @param includeNgrxRootModules Should the root ngrx StoreModule and EffectsModule be included in the result
   * @returns ModuleWithProviders array with the SharedIssueUiModule and optionally the ngrx store/effects root module
   */
  public static forRoot(issueController: Type<IssueController>, includeNgrxRootModules: boolean): ModuleWithProviders[] {
    const moduleWithProviders: ModuleWithProviders[] = [];

    if (includeNgrxRootModules) {
      moduleWithProviders.push(EffectsModule.forRoot([]));
      moduleWithProviders.push(StoreModule.forRoot({}, {
        runtimeChecks: {
          strictStateImmutability: true,
          strictActionImmutability: true,
          strictStateSerializability: true,
          strictActionSerializability: true,
        }
      }));
    }

    moduleWithProviders.push({
      ngModule: SharedIssueUiModule,
      providers: [{provide: IssueController , useClass: issueController}]
    });

    return moduleWithProviders;
  }
}

export function HttpLoaderFactory(http: HttpClient): TranslateHttpLoader {
  return new TranslateHttpLoader(http, 'assets/i18n/', '.json');
}
