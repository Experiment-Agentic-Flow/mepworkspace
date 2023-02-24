import { Component, OnDestroy, OnInit } from '@angular/core';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-csui-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss']
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject();
    
  constructor(private readonly hvacSpecificationsFacade: HvacSpecificationsFacade) {
  }

  ngOnInit(): void {
    this.hvacSpecificationsFacade.initializeShops("My Company"); //TODO use customer name from customerFacade
  }

  ngOnDestroy(): void { //TODO needed?
    this.unsubscribe.next();
  }
}
