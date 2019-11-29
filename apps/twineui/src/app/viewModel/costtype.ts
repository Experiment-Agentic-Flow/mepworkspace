import { CostTypeDto } from "../dto/costtype"
import { TextInputLogic } from "libs/twine-libraries/src/lib/common/textinput/TextInputLogic";
import { TextInputComponent } from "libs/twine-libraries/src/lib/common/textinput/TextInputComponent";

export class CostTypeVM {
  // Must match server's
  static iconNames = {
    Labor: "user",
    Equipment: "equipment_cost",
    Material: "material_cost",
    Subcontractor: "hard_hat",
    Other: "other_cost"
  };

  id: string;
  code: string;
  name: string;
  order: number;
  iconName: string;
  lastModified: Date;
  quantityAdjustmentMethod: number;
  costAdjustmentMethod: number;
  displayNameCode: string;
  displayNameConversion: string;
  displayNameConversionAdjusted: string;
  displayNameQuantity: string;
  displayNameQuantityAdjustment: string;
  displayNameQuantityAdjustmentMethod: string;
  displayNameQuantityAdjusted: string;
  displayNameUnit: string;
  displayNameRate: string;
  displayNameCostAdjustment: string;
  displayNameCostAdjustmentMethod: string;
  displayNameRateAdjusted: string;
  displayNameUnitCost: string;
  displayNameUnitCostAdjusted: string;
  displayNameTotal: string;
  displayNameTotalAdjusted: string;
  displayNameGrossUnitCost: string;
  displayNameGrossTotal: string;
  isDeleted?: boolean;

  isLocked?: boolean;
  pendingDelete?: boolean = false;
  pendingDuplicate?: boolean = false;

  isInEditState: boolean;

  loadFromDto(dto: CostTypeDto) {
    this.id = dto.id;
    this.code = dto.code;
    this.name = dto.name;
    this.order = dto.order;
    this.iconName = dto.iconName;
    this.lastModified = dto.lastModified;
    this.quantityAdjustmentMethod = dto.quantityAdjustmentMethod;
    this.costAdjustmentMethod = dto.costAdjustmentMethod;
    Object.keys(dto).forEach(key => {
      if (key.startsWith("displayName"))
        this[key] = dto[key];
    });
    this.isDeleted = dto.isDeleted;
  }

  toDto(): CostTypeDto {
    const dto = new CostTypeDto();
    dto.id = this.id;
    dto.code = this.code;
    dto.name = this.name;
    dto.order = this.order;
    dto.iconName = this.iconName;
    dto.lastModified = this.lastModified;
    dto.quantityAdjustmentMethod = this.quantityAdjustmentMethod;
    dto.costAdjustmentMethod = this.costAdjustmentMethod;
    Object.keys(this).forEach(key => {
      if (key.startsWith("displayName"))
        dto[key] = this[key];
    });

    return dto;
  }

  static fromDto(dto: CostTypeDto): CostTypeVM {
    const vm = new CostTypeVM();
    vm.loadFromDto(dto);
    return vm;
  }
}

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
  showCantDeleteModal: () => void;

  get nameText(): string {
    if (this.nameLogic.hasValue) {
      return this.nameLogic.value.trim();
    }
    return '';
  }

  get costTypeHasError(): boolean {
    return (
      this.nameLogic.hasError
    );
  }

  get isNewCostType(): boolean {
    return this.costType == null || this.costType.id == null;
  }

  static fromCostTypeVM(
    costType: CostTypeVM,
    allCostTypes: CostTypeDto[]
  ): EditingCostTypeRow {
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
    return costType;
  }

  applyVMChanges(forced: boolean = false) {
    if (this.costType) {
      if (forced) {
        this.nameLogic.errorCode = '';
        this.nameLogic.setInitialValue(this.costType.name);
      }
      else {
        if (this.nameText === this.costType.name) {
          this.nameLogic.setInitialValue(this.costType.name);
        }
      }
    }
  }

  setFocusOnErrorElement() {
    setTimeout(() => {
      if (this.nameLogic.hasError && this.nameInput) {
        this.nameInput.input.nativeElement.focus();
      }
    });
  }
}
