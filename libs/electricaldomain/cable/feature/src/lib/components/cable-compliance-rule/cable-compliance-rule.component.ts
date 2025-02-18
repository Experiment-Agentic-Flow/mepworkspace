import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, ComplianceRule, ComplianceRuleOptions } from "../../../../../data-access/src/lib/+state/cable.models";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { setCompliesTo5226201Or5226204, setCompliesTo5226202Or5226203, setCompliesTo5226204 } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
	selector: 'mep-cable-compliance-rule',
  templateUrl: './cable-compliance-rule.component.html',
  styleUrls: ['./cable-compliance-rule.component.scss'],
  // This is needed in order to use the "custom-tooltip" from './cable-compliance-rule.component.scss'
  encapsulation: ViewEncapsulation.None,
  standalone: false
})
export class CableComplianceRuleComponent implements OnInit {

  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>){
    this.isCompliant = true;

    this.initialize();
  }

  complianceRules: ComplianceRule | undefined;
  complianceRulesOptions: ComplianceRuleOptions | undefined;
  isCompliant: boolean;
  
  ngOnInit(): void {
    this.updateIsCompliant();
  }
  
  initialize(): void {
    //console.log('initialize in mep-cable-compliance-rule');

    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-compliance-rule', 'background: black; color: LightGreen');

      if(cable !== null && cable !== undefined){
        this.complianceRules = cable.complianceRules;
      }
    }));

    this.cableFacade.fetchedComplianceRulesOptions$.pipe().subscribe(complianceRulesOpts => {
      //console.log('%cIn fetchedComplianceRulesOptions$.pipe() in mep-cable-compliance-rule', 'background: black; color: LightGreen');
      
      this.complianceRulesOptions = complianceRulesOpts;
    });
  }

  onUpdateCompliesTo5226201Or5226204(): void {
    console.log("Entered the \"onUpdateCompliesTo5226201Or5226204\" function");

    console.log("Called the \"setCompliesTo5226201Or5226204\" action");
    this.store.dispatch(setCompliesTo5226201Or5226204(
      {compliesTo5226201Or5226204: this.complianceRules!.concealedInCeilingsOrFloorsComplianceRule.compliesTo5226201Or5226204}));

    this.updateIsCompliant();
  }

  onUpdateCompliesTo5226202Or5226203(): void {
    console.log("Entered the \"onUpdateCompliesTo5226202Or5226203\" function");

    console.log("Called the \"setCompliesTo5226202Or5226203\" action");
    this.store.dispatch(setCompliesTo5226202Or5226203(
      {compliesTo5226202Or5226203: this.complianceRules!.concealedInWallsOrPartitionsComplianceRule.compliesTo5226202Or5226203}));

    this.updateIsCompliant();
  }

  onUpdateCompliesTo5226204(): void {
    console.log("Entered the \"onUpdateCompliesTo5226204\" function");

    console.log("Called the \"setCompliesTo5226204\" action");
    this.store.dispatch(setCompliesTo5226204(
      {compliesTo5226204: this.complianceRules!.concealedInWallsOrPartitionsComplianceRule.compliesTo5226204}));

    this.updateIsCompliant();
  }

  updateIsCompliant(): void {
    this.isCompliant = this.isCompliantMethod();
  }

  isCompliantMethod(): boolean {
    if(this.isConcealedInWall()){
      if(this.compliesTo5226202Or5226203() && this.circuitHasRcdFor30mA()){
        return true;
      }

      if(this.compliesTo5226204()){
        return true;
      }
    }

    if(this.isConcealedInCeiling() && this.compliesTo5226201Or5226204()){
      return true;
    }

    return false;
  }

  isConcealedInWall(): boolean {
    return this.complianceRulesOptions!.concealedInWallsOrPartitionsComplianceRule.compliesTo5226202Or5226203.available &&
      this.complianceRulesOptions!.concealedInWallsOrPartitionsComplianceRule.compliesTo5226204.available;
  }

  isConcealedInCeiling(): boolean {
    return this.complianceRulesOptions!.concealedInCeilingsOrFloorsComplianceRule.compliesTo5226201Or5226204.available;
  }

  compliesTo5226202Or5226203(): boolean {
    return this.complianceRules!.concealedInWallsOrPartitionsComplianceRule.compliesTo5226202Or5226203;
  }

  // True if circuit has RCD for 30mA.
  circuitHasRcdFor30mA(): boolean {
    // TODO electricaldomain cable
    // TODO electricaldomain cable: provide logic to determine if 30mA RCD is present.
    // TODO electricaldomain cable
    return true;
  }

  compliesTo5226204(): boolean {
    return this.complianceRules!.concealedInWallsOrPartitionsComplianceRule.compliesTo5226204;
  }

  compliesTo5226201Or5226204(): boolean {
    return this.complianceRules!.concealedInCeilingsOrFloorsComplianceRule.compliesTo5226201Or5226204;
  }

  isCompliantDisplayText(): string {
    return this.isCompliant ? "COMPLIANT" : "NON-COMPLIANT";
  }

  get concealedCablesTooltipText(): string {
    let concealedCablesTooltipText: string = "Cables concealed in ";
    
    if(this.isConcealedInWall()){
      concealedCablesTooltipText += "walls or partitions."
      return concealedCablesTooltipText;
    }
    
    if(this.isConcealedInCeiling()){
      concealedCablesTooltipText += "ceilings or floors."
      return concealedCablesTooltipText;
    }

    return "";
  }
}