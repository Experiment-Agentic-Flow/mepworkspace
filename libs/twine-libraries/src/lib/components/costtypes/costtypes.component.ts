import { Component, OnInit,Input } from '@angular/core';
import { CosttypesFacade, CostCenter } from '@hcworkspace/twine-persist';
import { CostTypeDto } from '@hcworkspace/twine-persist';
import { CosttypeRowComponent } from '../costtype-row/costtype-row.component';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { TextInputLogic } from '../costlibraries/common/TextInputLogic';

@Component({
  selector: 'hcworkspace-costtypetable',
  templateUrl: './costtypes.component.html',
  styleUrls: ['./costtypes.component.scss']
})
export class CosttypeTableComponent implements OnInit {
  @Input() textInput: TextInputLogic;
  costtypes = null;
  getElementText = LocalizationManager.getElementText;
  constructor(public costtypefacade: CosttypesFacade) {}

  async ngOnInit() {
    this.costtypes = this.costtypefacade.allCosttypes$;
    this.costtypefacade.loadAllCostTypes();
  }
}
