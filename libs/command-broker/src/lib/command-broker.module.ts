import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommandBrokerService } from './services/command-broker.service';

@NgModule({
  imports: [CommonModule],
  providers: [CommandBrokerService]
})
export class CommandBrokerModule {}
