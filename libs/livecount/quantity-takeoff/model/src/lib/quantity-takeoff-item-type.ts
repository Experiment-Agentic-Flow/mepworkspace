export enum QuantityTakeoffItemType {
  other = "Other", 
  beam = "Beam",
  column = "Column",
  door = "Door",
  objectType = "Object",
  railing = "Railing",
  roof = "Roof",
  room = "Room",
  slab = "Slab",
  stair = "Stair",
  surface = "Surface",
  wall = "Wall",
  window = "Window"
}

export interface ItemType {
  id: string;
  name: string;
} 