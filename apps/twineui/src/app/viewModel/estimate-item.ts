import { EstimateItemDto } from "../dto/estimate-item";

//TODO: These are initial properties for Save Takeoff Item. We will add more field in this.

export class EstimateItemVM {
  groupId: string;
  itemId: string;
  itemTakeoffQuantity: number;
  clItemId: string
  clItemDescription: string;
  clItemUnit: string;
  clItemLaborUnitCost: number;
  clItemMaterialUnitCost: number;
  createdDate: Date;

  loadFromDto(dto: EstimateItemDto) {
    this.groupId = dto.groupId;
    this.itemId = dto.itemId;

    if (dto.secondaryPayload && dto.secondaryPayload.trim().length > 0) {
      this.parsePayload(dto.secondaryPayload);
    }
    this.createdDate = this.createdDate == null ? new Date() : this.createdDate;
  }

  toDto(): EstimateItemDto {
    let dto = new EstimateItemDto();

    dto.groupId = this.groupId;
    dto.itemId = this.itemId;
    dto.secondaryPayload = this.stringifyPayload();

    return dto
  }

  static fromDto(dto: EstimateItemDto): EstimateItemVM {
    let vm = new EstimateItemVM();
    vm.loadFromDto(dto);
    return vm;
  }

  stringifyPayload(): string {
    let payload = {};

    Object.keys(this).forEach(key => {
      if (this.payloadDoesNotMatch.indexOf(key) === -1) {
        payload[key] = this[key];
      }
    });

    return JSON.stringify(payload);
  }

  parsePayload(payload: string) {

    let data = JSON.parse(payload);

    Object.keys(data).forEach(key => {
      this[key] = data[key];
    })
  }

  private readonly payloadDoesNotMatch: string[] = ["groupId", "groupOrder", "itemId", "payloadDoesNotMatch"];
}
