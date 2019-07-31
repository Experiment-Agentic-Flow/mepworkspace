import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpluckinsinterceptService } from './interceptors/httpluckinsintercept.service';

@NgModule({
  imports: [
    CommonModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpluckinsinterceptService,
      multi: true
    }
  ]
})
export class LuckinsModule {}
