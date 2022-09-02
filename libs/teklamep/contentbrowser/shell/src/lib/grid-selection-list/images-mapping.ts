/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class ImagesMapping {
  static assetsPath = './assets/category-images/';

  public static categoryImagesPath: Map<string, string> = new Map([
    ['Accessories', ImagesMapping.assetsPath + 'Accessories.png'],
    ['Belimo', ImagesMapping.assetsPath + 'Belimo.png'],
    ['Danfoss', ImagesMapping.assetsPath + 'Danfoss.png'],
    ['Discipline', ImagesMapping.assetsPath + 'Disciplines.png'],
    ['Electrical Equipment', ImagesMapping.assetsPath + 'Electrical Equipment.png'],
    ['Grundfos', ImagesMapping.assetsPath + 'Grundfos.png'],
    ['Hangers', ImagesMapping.assetsPath + 'Hangers.png'],
    ['IMI Hydronic Engineering', ImagesMapping.assetsPath + 'IMI.png'],
    ['Manufacturer', ImagesMapping.assetsPath + 'Manufacturer.png'],
    ['Mechanical Equipment', ImagesMapping.assetsPath + 'Mechanical equipment.png'],
    ['Piping', ImagesMapping.assetsPath + 'Pipes.png'],
    ['Spirax Sarco', ImagesMapping.assetsPath + 'SpiraxSarco.png'],
    ['Trimble Generic', ImagesMapping.assetsPath + 'Trimble generic.png'],
    ['Valves', ImagesMapping.assetsPath + 'Valves.png'],
    ['Wilo', ImagesMapping.assetsPath + 'Wilo.png'],
    ['No Image', ImagesMapping.assetsPath + 'NoImage.png'],
    ['Angle Valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/327a4048-e5c2-423e-bc51-92cf46627817/binaries/thumbnail?download=true"],
    ['Control', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/4893571f-859d-4a6e-ab0b-3deec59fe131/binaries/thumbnail?download=true"],
    ['Flow Meter', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/aedf2cd7-9d0b-472a-af9b-0e30c27aa1ba/binaries/thumbnail?download=true"],
    ['Strainer', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/ab69cadb-c012-4b5f-b354-02eb8c92f32d/binaries/thumbnail?download=true"],
    ['Clamp', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/b5f685b9-c54a-4350-8f84-5010e5616ad9/binaries/thumbnail?download=true"],
    ['Air Handling Unit', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/cf47e295-e275-46ae-8a34-7094f8eaaf26/binaries/thumbnail?download=true"],
    ['Boiler', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/4893571f-859d-4a6e-ab0b-3deec59fe131/binaries/thumbnail?download=true"],
    ['Centrifugal Pump', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/aa5464b2-b5f2-4617-b094-636559f75665/binaries/thumbnail?download=true"],
    ['Chiller', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/9131ac99-c195-4ebe-a37c-494f7cee000c/binaries/thumbnail?download=true"],
    ['Convector Radiator', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/bdd5578c-aa48-4713-a294-324eb31ea2b9/binaries/thumbnail?download=true"],
    ['Double Pump', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/ef47d09a-61d6-4afd-bccd-7ea50717c225/binaries/thumbnail?download=true"],
    ['Expansion Tank', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/616a4fa0-637b-442a-981f-6d476c50d548/binaries/thumbnail?download=true"],
    ['Floor FCU', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/3d3107e4-40bf-47fd-954e-0fa5bf5c535a/binaries/thumbnail?download=true"],
    ['Heat Exchanger', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/6b70c72b-4c7b-4937-8b5f-943eb94edde2/binaries/thumbnail?download=true"],
    ['Panel Radiator', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/a15d4717-c7c2-42ba-8d23-5c301c68492d/binaries/thumbnail?download=true"],
    ['Pump', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/951bb458-f2fe-4543-a59a-d390e692a395/binaries/thumbnail?download=true"],
    ['Surge Tank', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/c80c9ba8-2d55-436f-a268-3f6250fc274d/binaries/thumbnail?download=true"],
    ['Ball Valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/a6e882cc-d5a5-4ff8-b39e-84306d1d6146/binaries/thumbnail?download=true"],
    ['Balancing Valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/755f75c9-781f-4367-9ae6-b7751aa33c39/binaries/thumbnail?download=true"],
    ['Check Valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/1a5406eb-4def-4f81-9de7-fdd9c3c1dc92/binaries/thumbnail?download=true"],
    ['Butterfly Valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/ebf1f65b-b297-46d2-894c-3dde3cbd9427/binaries/thumbnail?download=true"],
    ['Flow control valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/6fd4e005-62be-480a-bf31-e68cbfceda8c/binaries/thumbnail?download=true"],
    ['Mixing Valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/82279442-8840-443d-8c30-19f60ac36fa3/binaries/thumbnail?download=true"],
    ['Valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/cc77ee6c-9a06-40a8-a719-479388d08c21/binaries/thumbnail?download=true"],
    ['Radiator Valve', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/493f4e24-43f2-44d0-b275-d696ce3a367c/binaries/thumbnail?download=true"],
    ['Centrifugal pump', "https://3dwarehouse.sketchup.com/warehouse/v1.0/entities/aa5464b2-b5f2-4617-b094-636559f75665/binaries/thumbnail?download=true"],
  ]);

  static get CategoryImagesPath(): Map<string, string> {
    return this.categoryImagesPath;
  }
}
