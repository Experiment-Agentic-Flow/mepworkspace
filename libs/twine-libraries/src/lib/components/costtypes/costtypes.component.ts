import { Component, OnInit,Input } from '@angular/core';
import { CosttypesFacade, CostCenter } from '@hcworkspace/twine-persist';
import { CostTypeDto } from '@hcworkspace/twine-persist';
import { CosttypeRowComponent } from '../costtype-row/costtype-row.component';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { TextInputLogic } from '../costlibraries/common/TextInputLogic';
import 'rxjs/add/operator/map'

@Component({
  selector: 'hcworkspace-costtypetable',
  templateUrl: './costtypes.component.html',
  styleUrls: ['./costtypes.component.scss']
})
export class CosttypeTableComponent implements OnInit {
  @Input() textInput: TextInputLogic;
  getElementText = LocalizationManager.getElementText;
  costtypes$ = null;
  costTypeData:CostTypeDto[];

  constructor(public costtypefacade: CosttypesFacade) {}

  async ngOnInit() {
    var subscription = this.costtypefacade.allCosttypes$.subscribe(results => {      
    this.costTypeData = Object.assign([], <CostTypeDto[]>results);
     });          
     
    this.costtypefacade.loadAllCostTypes();
  }
  public setFocusOnId: string;

  get adding() {
    return this.costTypeData && this.costTypeData.any(r => r.isNewCostCategory);
}

  addCostCategory(){
    if (!this.adding) {
      var costType = new CostTypeDto();
      this.costTypeData.push(costType); 
    //this.costtypefacade.createCostType(costType);
     this.scrollToBottom();
     this.setFocusOnId = "costcategory-name-" + costType.id;
    }
  }

  private scrollToBottom() {
    // Scroll to div's bottom
    const elem = document.getElementById("div-costtype-table") as HTMLElement;
    elem.scrollTop = elem.scrollHeight;
}
  
ngAfterViewChecked() {
  if (this.setFocusOnId) {
      let id = this.setFocusOnId;
      this.setFocusOnId = "";
      let element = document.getElementById(id);
      if (element)
          element.focus();
  }
}
  costCategoryUpdated(_costTypes: CostTypeDto){
    this.costTypeData.forEach(costData=>{
      if (costData.id === _costTypes.id) {
        costData=_costTypes;
    }
    }); 
  }

  costTypeAdded(id: number) {
    // TODO: Snack Bar.   
  }
}
