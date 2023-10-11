import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableEntity, CableFacade, GroupedCablesSettings, GroupedCablesSettingsOptions, ViewCable, setApplyEnabled, setLiableToSimOverload, setNoGroupedCircuits } from '@hcworkspace/electricaldomain/cable/data-access';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'mep-grouped-cables',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule],
  templateUrl: './grouped-cables.component.html',
  styleUrls: ['./grouped-cables.component.scss', '../cable-parallel-cables/cable-parallel-cables.component.scss'],
})
export class GroupedCablesComponent implements OnInit{

  cable$ : Observable<ViewCable|null|undefined>;
  cableGroupedCircuitsSettings$ : Observable<GroupedCablesSettings|undefined>;
  cableGroupedCircuitsOptions$ : Observable<GroupedCablesSettingsOptions|undefined>;
  isGroupedCircuitNoValid = true;
  groupedCircuitLabel = "Grouping\n(with other circuits)"

  constructor(private readonly cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.cable$ = {} as Observable<ViewCable>;
    this.cableGroupedCircuitsSettings$ = this.cableFacade.groupedCircuitsSettings$;
    this.cableGroupedCircuitsOptions$ = this.cableFacade.groupedCircuitsOptions$;
  }
  ngOnInit(): void {
    if(this.cableFacade.fetchedCable$ !== null && this.cableFacade.fetchedCable$ !== undefined){
      this.cable$ = this.cableFacade.fetchedCable$;
    }

    this.cableGroupedCircuitsSettings$ = this.cableFacade.groupedCircuitsSettings$;
    this.cableGroupedCircuitsOptions$ = this.cableFacade.groupedCircuitsOptions$;
    //TODO: Check if the apply button should be enabled here when this approach is applied to other components.
    this.store.dispatch(setApplyEnabled({isApplyEnabled: true})); //Enable the apply button.
  }

  onUpdateNoGroupedCkts(noOfGroupedCkt : string, opts: GroupedCablesSettingsOptions) : void{
    console.log("Setting noOfGrpCkt to", noOfGroupedCkt);
    var grpCktNo = parseInt(noOfGroupedCkt);
    if(isNumberValid(grpCktNo, opts.noInGroup)){
      this.store.dispatch(setNoGroupedCircuits({ noGroupedCircuits: grpCktNo}));
      this.store.dispatch(setApplyEnabled({isApplyEnabled: true}));
      this.isGroupedCircuitNoValid = true;
    } else{
      this.store.dispatch(setApplyEnabled({isApplyEnabled: false}));
      this.isGroupedCircuitNoValid = false;
    }
    
  }

  onUpdateLiableToSimOverload(isLiableToSimOverload: boolean): void{
    this.store.dispatch(setLiableToSimOverload({ isLiableToSimOverload: isLiableToSimOverload }));
  }

}
