import { KeyQuantityTypeDto } from '../dto/keyquantitytype';

export class KeyQuantityType {
  id: string;
  name: string;

  createdBy: string;
  createdById: string;
  created: Date;
  lastModifiedBy: string;
  lastModifiedById: string;
  lastModified: Date;

  isDeleted?: boolean;

  constructor() {
    this.name = "";
  }

  static fromDto(dto: KeyQuantityTypeDto): KeyQuantityType {
    const vm = new KeyQuantityType();
    vm.loadFromDto(dto);
    return vm;
  }

  loadFromDto(dto: KeyQuantityTypeDto) {
    this.id = dto.id;
    this.name = dto.name;

    this.createdBy = dto.createdBy;
    this.createdById = dto.createdById;
    this.created = dto.created;
    this.lastModifiedBy = dto.lastModifiedBy;
    this.lastModifiedById = dto.lastModifiedById;
    this.lastModified = dto.lastModified;
    
    this.isDeleted = dto.isDeleted;
  }

  toDto(): KeyQuantityTypeDto {
    const dto = new KeyQuantityTypeDto();
    dto.id = this.id;
    dto.name = this.name;

    dto.createdBy = this.createdBy;
    dto.createdById = this.createdById;
    dto.created = this.created;
    dto.lastModifiedBy = this.lastModifiedBy;
    dto.lastModifiedById = this.lastModifiedById;
    dto.lastModified = this.lastModified;    
    dto.isDeleted = this.isDeleted;

    return dto;
  }
}
