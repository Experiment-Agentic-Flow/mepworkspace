import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import LogRocket from 'logrocket';


@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, RouterModule.forRoot([])],
  providers: [
    {
        provide: LOGGER_CONFIG,
        useFactory: () => ({
          error: (message: string, err?: any, extra?: Record<string, string | boolean | number>) => {
            try {
              if (err instanceof Error) {
                err.name = message;
              } else if (err) {
                err = new Error(JSON.stringify(err));
                err.name = message;
              } else {
                err = new Error(message);
              }
  
              console.error(message, err, extra);
  
              LogRocket.captureException(err, { extra });
            } catch (e) {
              console.error(e);
            }
          },
        }),
      },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
