import { Inject, Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { HttpClient } from '@angular/common/http';
import { CableDataAccessConfig } from "../config/cable.config";
import { CableEntity, ViewCable, EuroClass, CableEuroClassificationOptions, CdCalculationRequest, CsCalculationRequest,
    CiCalculationRequest, CaCalculationRequest,
    CableOptions} from "../+state/cable.models";
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { TranslocoService } from "@jsverse/transloco";

const CABLE_ENDPOINT = 'cable';
const CALC_ENDPOINT = "calculation"
@Injectable({
    providedIn: 'root'
})
export class CableService{

constructor(private httpClient: HttpClient, @Inject(CableDataAccessConfig) private env: CableDataAccessConfig, private translocoService: TranslocoService) {}

getCableOptions(projectId: string, cableId: string): Observable<CableEntity> {
    let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetCableOptions URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/${projectId}/${cableId}`;
    console.log(url);
    return this.httpClient.get<CableEntity>(url, { headers: {'Accept-Language': lang} });
}

getCableOptionsWithCurrentState(projectId: string, cableId: string, currentState: ViewCable): Observable<CableEntity> {
    let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetCableOptionsWithCurrentState URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/${projectId}/${cableId}`;
    console.log(url);
    return this.httpClient.post<CableEntity>(url, currentState, { headers: {'Accept-Language': lang} });
}

applyCableChanges(projectId: string, cableId: string, proposedState: ViewCable): Observable<ApplyResponse> {
    console.log('%cApplyCableChanges URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/apply/${projectId}/${cableId}`;
    console.log(url);
    return this.httpClient.post<ApplyResponse>(url, proposedState);
}

getCableEuroClassificationOptions(euroClass: EuroClass): Observable<CableEuroClassificationOptions> {
    let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetCableEuroClassificationOptions URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/cableEuroClassificationOptions/${euroClass}`;
    console.log(url);
    return this.httpClient.get<CableEuroClassificationOptions>(url, { headers: { 'Accept-Language': lang } });
}

getCalculatedCd(cdCalculationRequest: CdCalculationRequest): Observable<number | undefined>{
    console.log('%cGetCalculatedCd URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CALC_ENDPOINT}/getCalculatedCd`;
    return this.httpClient.post<number | undefined>(url, cdCalculationRequest);
}

getCalculatedCs(csCalculationRequest: CsCalculationRequest): Observable<number | undefined>{
    console.log('%cGetCalculatedCs URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CALC_ENDPOINT}/getCalculatedCs`;
    return this.httpClient.post<number | undefined>(url, csCalculationRequest);
}

getCalculatedCi(ciCalculationRequest: CiCalculationRequest): Observable<number | undefined>{
    console.log('%cGetCalculatedCi URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CALC_ENDPOINT}/getCalculatedCi`;
    return this.httpClient.post<number | undefined>(url, ciCalculationRequest);
}

getCalculatedCa(caCalculationRequest: CaCalculationRequest): Observable<number | undefined>{
    console.log('%cGetCalculatedCa URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CALC_ENDPOINT}/getCalculatedCa`;
    return this.httpClient.post<number | undefined>(url, caCalculationRequest);
}

getCalculatedCtg(caCalculationRequest: CaCalculationRequest): Observable<number | undefined>{
    console.log('%cGetCalculatedCtg URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CALC_ENDPOINT}/getCalculatedCtg`;
    return this.httpClient.post<number | undefined>(url, caCalculationRequest);
}

//TODO: add actual fetching
getBulkCables(projectId: string): Observable<CableEntity[]> {
    console.log('%cGetBulkCables (DUMMY) for project:', 'background: black; color: Orange', projectId);
    const dummyCables: CableEntity[] = [
      {
        currentState: {
          id: 'cable-001',
          name: 'Dummy cable 1',
          description: 'Im a simple dummy cable',
          cableType: { id: 1 },
          installationMethod: { id: 1 },
          connectionType: 1,
          size: { id: 1, isAuto: true },
          cableThermalSettings: { temperature: 1000 },
          cableLength: { length: 0.1 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
      {
        currentState: {
          id: 'cable-002',
          name: 'Dummy cable 2',
          description: 'Im the better dummy cable',
          cableType: { id: 2 },
          installationMethod: { id: 2 },
          connectionType: 1,
          size: { id: 2, isAuto: false },
          cableThermalSettings: { temperature: 500 },
          cableLength: { length: 25 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
            {
        currentState: {
          id: 'cable-003',
          name: 'Dummy cable 3',
          description: 'Im a simple dummy cable',
          cableType: { id: 1 },
          installationMethod: { id: 1 },
          connectionType: 1,
          size: { id: 1, isAuto: true },
          cableThermalSettings: { temperature: 1000 },
          cableLength: { length: 0.1 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
      {
        currentState: {
          id: 'cable-004',
          name: 'Dummy cable 4',
          description: 'Im the better dummy cable',
          cableType: { id: 2 },
          installationMethod: { id: 2 },
          connectionType: 1,
          size: { id: 2, isAuto: false },
          cableThermalSettings: { temperature: 500 },
          cableLength: { length: 25 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
            {
        currentState: {
          id: 'cable-005',
          name: 'Dummy cable 5',
          description: 'Im a simple dummy cable',
          cableType: { id: 1 },
          installationMethod: { id: 1 },
          connectionType: 1,
          size: { id: 1, isAuto: true },
          cableThermalSettings: { temperature: 1000 },
          cableLength: { length: 0.1 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
      {
        currentState: {
          id: 'cable-006',
          name: 'Dummy cable 6',
          description: 'Im the better dummy cable',
          cableType: { id: 2 },
          installationMethod: { id: 2 },
          connectionType: 1,
          size: { id: 2, isAuto: false },
          cableThermalSettings: { temperature: 500 },
          cableLength: { length: 25 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
            {
        currentState: {
          id: 'cable-007',
          name: 'Dummy cable 7',
          description: 'Im a simple dummy cable',
          cableType: { id: 1 },
          installationMethod: { id: 1 },
          connectionType: 1,
          size: { id: 1, isAuto: true },
          cableThermalSettings: { temperature: 1000 },
          cableLength: { length: 0.1 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
      {
        currentState: {
          id: 'cable-008',
          name: 'Dummy cable 8',
          description: 'Im the better dummy cable',
          cableType: { id: 2 },
          installationMethod: { id: 2 },
          connectionType: 1,
          size: { id: 2, isAuto: false },
          cableThermalSettings: { temperature: 500 },
          cableLength: { length: 25 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
            {
        currentState: {
          id: 'cable-009',
          name: 'Dummy cable 9',
          description: 'Im a simple dummy cable',
          cableType: { id: 1 },
          installationMethod: { id: 1 },
          connectionType: 1,
          size: { id: 1, isAuto: true },
          cableThermalSettings: { temperature: 1000 },
          cableLength: { length: 0.1 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
      {
        currentState: {
          id: 'cable-010',
          name: 'Dummy cable 10',
          description: 'Im the better dummy cable',
          cableType: { id: 2 },
          installationMethod: { id: 2 },
          connectionType: 1,
          size: { id: 2, isAuto: false },
          cableThermalSettings: { temperature: 500 },
          cableLength: { length: 25 },
        } as ViewCable,
        options: {
          cableType: { id: { availableOptions: [] } },
          cableLength: {},
        } as CableOptions,
      },
    ];
    return of(dummyCables);
}
}
