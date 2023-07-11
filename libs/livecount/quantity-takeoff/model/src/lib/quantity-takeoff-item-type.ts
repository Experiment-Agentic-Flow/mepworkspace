export enum QuantityTakeoffItemType {
  manual = "Manual", 
  beamProfiled = "Beam Profiled",
  beamRectangular = "Beam Rectangular",
  cableTray = "Cable Tray",
  cableTrayFitting = "Cable Tray Fitting",
  columnProfiled = "Column Profiled",
  columnRectangular = "Column Rectangular",
  curtainWall = "Curtain Wall",
  curtainWallFrame = "Curtain Wall Frame",
  curtainWallPanel = "Curtain Wall Panel",
  door = "Door",
  ductFitting = "Duct Fitting",
  ductRectangular = "Duct Rectangular",
  ductRound = "Duct Round",
  equipment = "Equipment",
  lightFixture = "Light Fixture",
  objectType = "Object",
  opening = "Opening",
  pipeAndConduit = "Pipe and Conduit",
  pipeFitting = "Pipe Fitting",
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