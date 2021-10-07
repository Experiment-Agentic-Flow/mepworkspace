import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Style } from "@hcworkspace/data-models/estimate-models";

@Injectable({
  providedIn: 'root'
})
export class StylesService {

  getStyles(): Observable<Style[]> {
    const stylesData = <Style[]>JSON.parse(this.getStylesData());
    return of(stylesData);
  }

  private getStylesData(): string {
    return ` [ {"id":132556,"name": "CUSTOM RANK" ,"pointStyle": "","strokeWidth":25,"highlighterWidth": 8,"linePattern":"Solid","pointSize":15, "lineColor": "", "highlighterColor": ""},
     {"id":132556,"name": "Telivision" ,"pointStyle": "","strokeWidth":45,"highlighterWidth": 6,"linePattern":"Dashed","pointSize":15, "lineColor": "", "highlighterColor": ""},
     {"id":132556,"name": "Square Outline" ,"pointStyle": "","strokeWidth":25,"highlighterWidth": 4,"linePattern":"Solid","pointSize":15, "lineColor": "", "highlighterColor": ""},
     {"id":132556,"name": "Enterprise 9" ,"pointStyle": "","strokeWidth":5,"highlighterWidth": 3,"linePattern":"Dashed","pointSize":15, "lineColor": "", "highlighterColor": ""},
     {"id":132556,"name": "RNK Prod 9" ,"pointStyle": "","strokeWidth":15,"highlighterWidth": 8,"linePattern":"Solid","pointSize":15, "lineColor": "", "highlighterColor": ""},
     {"id":132556,"name": "RNK 1029 Deploy" ,"pointStyle": "","strokeWidth":5,"highlighterWidth": 7,"linePattern":"Dashed","pointSize":15, "lineColor": "", "highlighterColor": ""},
     {"id":132556,"name": "Triangle outline" ,"pointStyle": "","strokeWidth":25,"highlighterWidth": 8,"linePattern":"Solid","pointSize":15, "lineColor": "", "highlighterColor": ""},
     {"id":132556,"name": "Enterprise 9" ,"pointStyle": "","strokeWidth":35,"highlighterWidth": 9,"linePattern":"Solid","pointSize":15, "lineColor": "", "highlighterColor": ""},
     {"id":132556,"name": "Triangle outline" ,"pointStyle": "","strokeWidth":5,"highlighterWidth": 8,"linePattern":"Solid","pointSize":15, "lineColor": "", "highlighterColor": ""}
    ]`
  }

}