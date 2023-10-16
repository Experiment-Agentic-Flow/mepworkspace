export enum QuantityTakeoffItemType {
  other = "Other", 
  beam = "Beam",
  column = "Column",
  curtainWall = "Curtain Wall",
  door = "Door",
  objectType = "Object",
  opening = "Opening",
  railing = "Railing",
  rebar = "Rebar",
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