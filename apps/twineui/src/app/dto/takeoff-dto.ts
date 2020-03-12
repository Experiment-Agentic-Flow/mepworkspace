export class TakeoffDto {
  groupId: string;
  groupOrder: number = 0;
  itemId: string;
  auditType: string = 'Takeoff';
  primaryPayload: string = '[]';
  secondaryPayload: string;
}