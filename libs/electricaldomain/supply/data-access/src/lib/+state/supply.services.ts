import { Inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import {map} from "rxjs/operators";
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SupplyDataAccessConfig } from "../config/supply.config";
import { ApplyResponse, SupplyEntity, ViewSupply } from "./supply.models";
import { ElectrodeType, Phase, RodLayout, SystemEarthing, TnEarthingSupply } from "libs/electricaldomain/common/data-access/src/lib/common.models";
const SUPPLY_ENDPOINT = 'supply';
const CALC_ENDPOINT = "calculation"
@Injectable({
    providedIn: 'root'
})
export class SupplyService{

constructor(private httpClient: HttpClient, @Inject(SupplyDataAccessConfig) private env: SupplyDataAccessConfig) {}
    
// v1: any;
getSupplyOptions(projectId: string, supplyId: string) : Observable<SupplyEntity>{
    // this.v1 = this.httpClient.get<SupplyEntity>(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/${projectId}/${supplyId}`);
    // return this.v1;
    console.log('GetSupplyOptions URL:');
    console.log(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/${projectId}/${supplyId}`);
    return this.httpClient.get<SupplyEntity>(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/${projectId}/${supplyId}`);
}

getSupplyOptionsWithCurrentState(projectId: string, supplyId: string, currentState: ViewSupply ) : Observable<SupplyEntity>{
    console.log('GetSupplyOptionsWithCurrentState URL');
    console.log(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/${projectId}/${supplyId}`);
    return this.httpClient.post<SupplyEntity>(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/${projectId}/${supplyId}`,
                                      currentState)
}

getSinglePhaseNominalVoltage(threePhaseVoltage: number): Observable<number>{
    return this.httpClient.get<number>(`${this.env.supplyLogic_URI}/${CALC_ENDPOINT}/singlePhaseVoltage/${threePhaseVoltage}`);
}

getThreePhaseNominalVoltage(singlePhaseVoltage: number): Observable<number>{
    return this.httpClient.get<number>(`${this.env.supplyLogic_URI}/${CALC_ENDPOINT}/threephasenominalvoltage/${singlePhaseVoltage}`);
}

updateSupply(projectId: string, supplyId: string, proposedState: ViewSupply) : Observable<ApplyResponse>{

    // const viewSupply: ViewSupply = {
    //     id: supplyId,
    //     name: "name1",
    // discriminator: "supply",
    // description: "changeddescription",
    // phase: Phase.SingleA,
    // hasNeutral: false,
    // numberInParallel: 1,
    // NominalThreePhaseVoltage: 440,
    // NominalSinglePhaseVoltage : 230,
    // Frequency: 50,
    // phaseFaultLevels: {faultCurrent: 10, powerFactor: 0.45, re: 100, xe: 20, ze: 30 },
    // earthFaultLevels: {faultCurrent: 10, powerFactor: 0.45, re: 100, xe: 20, ze: 30 },
    // systemEarthing:SystemEarthing.Tn,
    // TnEarthingSettings: {cableLength: 10, cableSize: 2, earthingSupply: TnEarthingSupply.SinglePhaseAluminiumCable },
    // VoltageDropSettings: {},
    // Output: "984784B9-674E-4798-A0DE-13F8B5D7BC04",
    // TtEarhtSettings: {
    //     bondingConductor: {cableLength: 10, cableSize: 2, cableTypeId: "406768120", reactance:10, resistance:10 },
    //     bondingConductorReactance: 20,
    //     bondingConductorResistance: 20,
    //     electrode: {electrodeType: ElectrodeType.Plate, numberOfElectrodes: 1, plateArea: 10, plateHeight: 10, plateSpacing: 20, plateWidth: 1, resistance:10, rodDiameter: 2, rodLayout: RodLayout.HollowSquare, rodLength: 2, rodSpacing: 23, soilResitivity: 2},
    //     electrodeReactance: 10,
    //     electrodeResistance: 10,
    //     protectiveEquipotentialBonding : false
    // }
    // }
    console.log('UpdateSupply URL:');
    console.log(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/apply/${projectId}/${supplyId}`);
    return this.httpClient.post<ApplyResponse>(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/apply/${projectId}/${supplyId}`,proposedState);

}

}