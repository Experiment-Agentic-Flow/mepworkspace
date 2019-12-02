import { CostTypeVM } from "apps/twineui/src/app/viewModel/costtype";
import { TextInputLogic } from "../../../common/textinput/TextInputLogic";
import { TextInputComponent } from "../../../common/textinput/TextInputComponent";
import { CostTypeTemplates, CostTypeTemplate } from "./cost-type-templates";
import { Pipe, PipeTransform } from "@angular/core";
import { CostTypeDto } from "apps/twineui/src/app/dto/costtype";

export class EditingCostTypeRow {
  costType: CostTypeVM;
  nameLogic: TextInputLogic = new TextInputLogic();
  iconName: string;
  nameInput: TextInputComponent;
  isCreateSave: boolean = false;
  lastFocusElement: HTMLElement;
  divCostTypeRow: HTMLElement;
  isRowSelected: boolean = false;
  pendingDelete: boolean = false;
  pendingRestore: boolean = false;
  costTypeTemplate:CostTypeDto;
  public costTypesTemplates: CostTypeTemplate[] = [];

  showCantDeleteModal: () => void;

  constructor() {
    this.costTypesTemplates = CostTypeTemplates.getTemplates();
  }

  get name(): string {
    if (this.nameLogic.hasValue) {
      return this.nameLogic.value.trim();
    }
    return '';
  }

  get costTypeHasError(): boolean {
    return (
      this.nameLogic.hasError || this.costTypeTemplate === undefined
    );
  }

  get isNewCostType(): boolean {
    return this.costType == null || this.costType.id == null;
  }

  static fromCostTypeVM(costType: CostTypeVM): EditingCostTypeRow {
    let editingCostTypeRow: EditingCostTypeRow;
    editingCostTypeRow = new EditingCostTypeRow();
    editingCostTypeRow.costType = costType;
    editingCostTypeRow.applyVMChanges(true);

    return editingCostTypeRow;
  }

  toCostTypeVM(): CostTypeVM {
    let costType = new CostTypeVM();
    costType = this.costType;
    costType.name = this.nameText;
    costType.quantityAdjustmentMethod = this.costTypeTemplate.quantityAdjustmentMethod;
    costType.costAdjustmentMethod = this.costTypeTemplate.costAdjustmentMethod;
    Object.keys(this.costTypeTemplate).forEach(key => {
      if (key.startsWith("displayName"))
        costType[key] = this.costTypeTemplate[key];
    });
    return costType;
  }

  applyVMChanges(forced: boolean = false) {
    if (this.costType) {
      if (forced) {
        this.nameLogic.errorCode = '';
        this.nameLogic.setInitialValue(this.costType.name);
        this.costTypeTemplate = CostTypeTemplates.matchTemplate(this.costType);
      }
      else {
        if (this.nameText === this.costType.name) {
          this.nameLogic.setInitialValue(this.costType.name);
        }

        let costTypeTemplate = CostTypeTemplates.matchTemplate(this.costType);
        if(costTypeTemplate === this.costTypeTemplate){
          this.costTypeTemplate = costTypeTemplate;
        }
      }
    }
  }
}

@Pipe({
  name: 'nonCostTypesDeleted'
})
export class NonCostTypesDeletedPipe implements PipeTransform {
  transform(items: EditingCostTypeRow[]): EditingCostTypeRow[] {
    if (!items) return [];
    return items.filter(item => item.costType.isDeleted !== true);
  }
}
