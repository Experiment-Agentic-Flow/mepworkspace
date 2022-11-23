/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class SolutionServiceMocks {

  static get inputMultipleNodesSaddle() {
    return '[{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"8850799c-931b-4c3f-9798-53c480960ff2.0","PropertySet":{"direction":{"X":-1.0,"Y":0.0,"Z":6.12323399573677E-17},"upDirection":{"X":6.12323399573677E-17,"Y":0.0,"Z":1.0},"origin":{"X":88.84517019699196,"Y":291.41031469540314,"Z":-3.637978807091713E-12},"shape":"Round","innerDiameter":26.9,"diameter":26.9,"connectionType":1,"systemType":""}}],"Id":"8850799c-931b-4c3f-9798-53c480960ff2","PropertySet":{"category":9,"trimbleId":"7d59af7f-feeb-4f90-b2d2-c1c9e08f0539","tradeDisciplines":"Piping","pipeLength":450.0,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b.1","PropertySet":{"direction":{"X":6.123031769111886E-17,"Y":1.0,"Z":6.12323399573677E-17},"upDirection":{"X":3.749275628560216E-33,"Y":6.12323399573677E-17,"Z":-1.0},"origin":{"X":1.7843146147268458E-14,"Y":291.41031469540314,"Z":0.0},"shape":"Round","innerDiameter":114.3,"diameter":114.3,"connectionType":1,"systemType":""}}],"Id":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b","PropertySet":{"category":9,"trimbleId":"65940933-0a74-45af-9ad3-964dc588192a","tradeDisciplines":"Piping","pipeLength":291.41031469540314,"isInputElement":true}},{"Connectors":[{"$id":"3","ConnectionIds":[],"Id":"09feb1f5-4360-47f8-bfc6-81d052ec4a21.0","PropertySet":{"direction":{"X":-6.123233995736766E-17,"Y":-1.0,"Z":6.12323399573677E-17},"upDirection":{"X":3.749399456654647E-33,"Y":6.12323399573677E-17,"Z":1.0},"origin":{"X":1.602700043123523E-14,"Y":291.41031469540314,"Z":-1.8162693047133203E-12},"shape":"Round","innerDiameter":114.3,"diameter":114.3,"connectionType":1,"systemType":""}}],"Id":"09feb1f5-4360-47f8-bfc6-81d052ec4a21","PropertySet":{"category":9,"trimbleId":"65940933-0a74-45af-9ad3-964dc588192a","tradeDisciplines":"Piping","pipeLength":208.58968530459686,"isInputElement":true,"originalElementId":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b"}}],"Id":"76fe4852-674c-41d3-8809-25a0968ad1ec","PropertySet":{"productLines":["Steel","Steel","Steel"],"tradeDisciplines":["Piping"],"intersectionPoint":{"X":1.602700043123523E-14,"Y":291.41031469540314,"Z":-1.8162693047133203E-12}}},{"Elements":[{"Connectors":[{"$id":"4","ConnectionIds":[],"Id":"55A5DD91975C42AD9025618A50087A2C","PropertySet":{"direction":{"X":1.0,"Y":9.95819472765448E-17,"Z":-1.262177448353619E-29},"upDirection":{"X":3.878569860458773E-30,"Y":6.334394474359129E-14,"Z":1.0},"origin":{"X":57.15,"Y":291.41031469540314,"Z":-3.636038037655204E-12},"shape":"Round","innerDiameter":114.3,"diameter":114.3,"connectionType":-1,"systemType":"","endType":1}}],"Id":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b","PropertySet":{"category":9,"trimbleId":"65940933-0a74-45af-9ad3-964dc588192a","tradeDisciplines":"Piping","pipeLength":291.41031469540314,"isInputElement":true}},{"Connectors":[{"$id":"5","ConnectionIds":[],"Id":"8850799c-931b-4c3f-9798-53c480960ff2.0","PropertySet":{"direction":{"X":-1.0,"Y":0.0,"Z":6.12323399573677E-17},"upDirection":{"X":6.12323399573677E-17,"Y":0.0,"Z":1.0},"origin":{"X":88.84517019699196,"Y":291.41031469540314,"Z":-3.637978807091713E-12},"shape":"Round","innerDiameter":26.9,"diameter":26.9,"connectionType":1,"systemType":""}}],"Id":"8850799c-931b-4c3f-9798-53c480960ff2","PropertySet":{"category":9,"trimbleId":"7d59af7f-feeb-4f90-b2d2-c1c9e08f0539","tradeDisciplines":"Piping","pipeLength":450.0,"isInputElement":true}}],"Id":"7ce2ffe5-ec54-4318-b42f-e9af3e39be4a","PropertySet":{"productLines":["Steel","Steel"],"tradeDisciplines":["Piping"],"intersectionPoint":{"X":57.15000000000002,"Y":291.41031469540314,"Z":-3.6360380376552042E-12}}}]';
  }

  static get inputSingleNode() {
    return '[{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"8850799c-931b-4c3f-9798-53c480960ff2.0","PropertySet":{"direction":{"X":-1,"Y":0,"Z":6.12323399573677e-17},"upDirection":{"X":6.12323399573677e-17,"Y":0,"Z":1},"origin":{"X":88.84517019699196,"Y":291.41031469540314,"Z":-3.637978807091713e-12},"shape":"Round","innerDiameter":26.9,"diameter":26.9,"connectionType":1,"systemType":""}}],"Id":"8850799c-931b-4c3f-9798-53c480960ff2","PropertySet":{"category":9,"trimbleId":"7d59af7f-feeb-4f90-b2d2-c1c9e08f0539","tradeDisciplines":"Piping","pipeLength":450,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b.1","PropertySet":{"direction":{"X":6.123031769111886e-17,"Y":1,"Z":6.12323399573677e-17},"upDirection":{"X":3.749275628560216e-33,"Y":6.12323399573677e-17,"Z":-1},"origin":{"X":1.7843146147268458e-14,"Y":291.41031469540314,"Z":0},"shape":"Round","innerDiameter":114.3,"diameter":114.3,"connectionType":1,"systemType":""}}],"Id":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b","PropertySet":{"category":9,"trimbleId":"65940933-0a74-45af-9ad3-964dc588192a","tradeDisciplines":"Piping","pipeLength":291.41031469540314,"isInputElement":true}},{"Connectors":[{"$id":"3","ConnectionIds":[],"Id":"09feb1f5-4360-47f8-bfc6-81d052ec4a21.0","PropertySet":{"direction":{"X":-6.123233995736766e-17,"Y":-1,"Z":6.12323399573677e-17},"upDirection":{"X":3.749399456654647e-33,"Y":6.12323399573677e-17,"Z":1},"origin":{"X":1.602700043123523e-14,"Y":291.41031469540314,"Z":-1.8162693047133203e-12},"shape":"Round","innerDiameter":114.3,"diameter":114.3,"connectionType":1,"systemType":""}}],"Id":"09feb1f5-4360-47f8-bfc6-81d052ec4a21","PropertySet":{"category":9,"trimbleId":"65940933-0a74-45af-9ad3-964dc588192a","tradeDisciplines":"Piping","pipeLength":208.58968530459686,"isInputElement":true,"originalElementId":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b"}}],"Id":"76fe4852-674c-41d3-8809-25a0968ad1ec","PropertySet":{"productLines":["Steel","Steel","Steel"],"tradeDisciplines":["Piping"],"intersectionPoint":{"X":1.602700043123523e-14,"Y":291.41031469540314,"Z":-1.8162693047133203e-12}}}]';
  }

  static get inputSingleNodeNoArray() {
    return '{"Elements":[{"Connectors":[{"$id":"1","ConnectionIds":[],"Id":"8850799c-931b-4c3f-9798-53c480960ff2.0","PropertySet":{"direction":{"X":-1,"Y":0,"Z":6.12323399573677e-17},"upDirection":{"X":6.12323399573677e-17,"Y":0,"Z":1},"origin":{"X":88.84517019699196,"Y":291.41031469540314,"Z":-3.637978807091713e-12},"shape":"Round","innerDiameter":26.9,"diameter":26.9,"connectionType":1,"systemType":""}}],"Id":"8850799c-931b-4c3f-9798-53c480960ff2","PropertySet":{"category":9,"trimbleId":"7d59af7f-feeb-4f90-b2d2-c1c9e08f0539","tradeDisciplines":"Piping","pipeLength":450,"isInputElement":true}},{"Connectors":[{"$id":"2","ConnectionIds":[],"Id":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b.1","PropertySet":{"direction":{"X":6.123031769111886e-17,"Y":1,"Z":6.12323399573677e-17},"upDirection":{"X":3.749275628560216e-33,"Y":6.12323399573677e-17,"Z":-1},"origin":{"X":1.7843146147268458e-14,"Y":291.41031469540314,"Z":0},"shape":"Round","innerDiameter":114.3,"diameter":114.3,"connectionType":1,"systemType":""}}],"Id":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b","PropertySet":{"category":9,"trimbleId":"65940933-0a74-45af-9ad3-964dc588192a","tradeDisciplines":"Piping","pipeLength":291.41031469540314,"isInputElement":true}},{"Connectors":[{"$id":"3","ConnectionIds":[],"Id":"09feb1f5-4360-47f8-bfc6-81d052ec4a21.0","PropertySet":{"direction":{"X":-6.123233995736766e-17,"Y":-1,"Z":6.12323399573677e-17},"upDirection":{"X":3.749399456654647e-33,"Y":6.12323399573677e-17,"Z":1},"origin":{"X":1.602700043123523e-14,"Y":291.41031469540314,"Z":-1.8162693047133203e-12},"shape":"Round","innerDiameter":114.3,"diameter":114.3,"connectionType":1,"systemType":""}}],"Id":"09feb1f5-4360-47f8-bfc6-81d052ec4a21","PropertySet":{"category":9,"trimbleId":"65940933-0a74-45af-9ad3-964dc588192a","tradeDisciplines":"Piping","pipeLength":208.58968530459686,"isInputElement":true,"originalElementId":"5cc91e6b-ee8b-4325-85dc-cfadfd30b31b"}}],"Id":"76fe4852-674c-41d3-8809-25a0968ad1ec","PropertySet":{"productLines":["Steel","Steel","Steel"],"tradeDisciplines":["Piping"],"intersectionPoint":{"X":1.602700043123523e-14,"Y":291.41031469540314,"Z":-1.8162693047133203e-12}}}';
  }

  static get solutionsResult() {
    return {
      solutions: [
        {
          elements: [
            {
              connectors: [
                {
                  $id: '1',
                  connectionids: [
                    '1ac7d57c-d1b9-4728-9679-c320747399d5'
                  ],
                  id: 'a2fe442d-5e34-461b-94e8-e5a938ad3d45',
                  propertySet: {
                    direction: {
                      x: -1.0,
                      y: 0.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                },
                {
                  $id: '2',
                  connectionids: [
                    '39e4f25b-56ea-4859-b578-216bcd50d5c4'
                  ],
                  id: '41b00cc3-a860-4318-b188-501b9b9e7ac1',
                  propertySet: {
                    direction: {
                      x: 6.123233995736766e-17,
                      y: 1.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                }
              ],
              id: '22ae67c9-abad-4833-b441-bfe48ec2b1d9',
              propertySet: {
                ismainelement: true,
                category: 1,
                length1: 152.5,
                length2: 152.5,
                trimbleid: 'fe18ac17-556f-401a-8dc7-24c0e6c5ba7f'
              }
            },
            {
              connectors: [
                {
                  $id: '3',
                  connectionids: [
                    '1ac7d57c-d1b9-4728-9679-c320747399d5'
                  ],
                  id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
                  propertySet: {
                    direction: {
                      x: -1.6081226496766366e-16,
                      y: 1.0,
                      z: 6.123233995736766e-17
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 6000.0,
                isInputElement: true
              }
            },
            {
              connectors: [
                {
                  $id: 4,
                  connectionids: [
                    '39e4f25b-56ea-4859-b578-216bcd50d5c4'
                  ],
                  id: 'f12ff422-3dd8-4ea4-a937-694a470d0348.0',
                  propertySet: {
                    direction: {
                      x: -5.66553889764798e-16,
                      y: 0.0,
                      z: -1.0
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'f12ff422-3dd8-4ea4-a937-694a470d0348',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 1599.9999999999998,
                isInputElement: true
              }
            }
          ],
          connections: [
            {
              connectors: [
                {
                  $ref: '3'
                },
                {
                  $ref: '1'
                }
              ],
              id: '1ac7d57c-d1b9-4728-9679-c320747399d5',
              propertySet: {}
            },
            {
              connectors: [
                {
                  $ref: '4'
                },
                {
                  $ref: '2'
                }
              ],
              id: '39e4f25b-56ea-4859-b578-216bcd50d5c4',
              propertySet: {}
            }
          ],
          id: '9a48b2b3-9a4a-4cb4-b09c-acd4d009358b',
          propertySet: {}
        },
        {
          elements: [
            {
              connectors: [
                {
                  $id: '5',
                  connectionids: [
                    'b140aa7f-609d-45c3-b858-5cf591ec950b'
                  ],
                  id: '2d3ab1eb-a6e7-4b30-89d9-bb85212f4872',
                  propertySet: {
                    direction: {
                      x: -1.0,
                      y: 0.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                },
                {
                  $id: 6,
                  connectionids: [
                    '7f776cf9-657b-433b-9bc9-bd3e0fa300aa'
                  ],
                  id: 'ae7f6a1d-61ed-4a74-8ba6-7499a8167d84',
                  propertySet: {
                    direction: {
                      x: 6.123233995736766e-17,
                      y: 1.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                }
              ],
              id: 'b0bad2a2-994e-4dff-9491-79148501a723',
              propertySet: {
                ismainelement: true,
                category: 1,
                length1: 152.5,
                length2: 152.5,
                trimbleid: '97f51141-9253-44f3-882f-c0cdccc2a0b7'
              }
            },
            {
              connectors: [
                {
                  $id: '7',
                  connectionids: [
                    'b140aa7f-609d-45c3-b858-5cf591ec950b'
                  ],
                  id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
                  propertySet: {
                    direction: {
                      x: -1.6081226496766366e-16,
                      y: 1.0,
                      z: 6.123233995736766e-17
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 6000.0,
                isInputElement: true
              }
            },
            {
              connectors: [
                {
                  $id: '8',
                  connectionids: [
                    '7f776cf9-657b-433b-9bc9-bd3e0fa300aa'
                  ],
                  id: 'f12ff422-3dd8-4ea4-a937-694a470d0348.0',
                  propertySet: {
                    direction: {
                      x: -5.66553889764798e-16,
                      y: 0.0,
                      z: -1.0
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'f12ff422-3dd8-4ea4-a937-694a470d0348',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 1599.9999999999998,
                isInputElement: true
              }
            }
          ],
          connections: [
            {
              connectors: [
                {
                  $ref: '7'
                },
                {
                  $ref: '5'
                }
              ],
              id: 'b140aa7f-609d-45c3-b858-5cf591ec950b',
              propertySet: {}
            },
            {
              connectors: [
                {
                  $ref: '8'
                },
                {
                  $ref: '6'
                }
              ],
              id: '7f776cf9-657b-433b-9bc9-bd3e0fa300aa',
              propertySet: {}
            }
          ],
          id: '7f7e3f73-0da5-4e40-b4fc-bdaec00d03bf',
          propertySet: {}
        },
        {
          elements: [
            {
              connectors: [
                {
                  $id: '9',
                  connectionids: [
                    '45f75417-68e2-4a58-9cbd-56756dbdb740'
                  ],
                  id: '421aef33-5a22-4132-a39a-4de865b71ba0',
                  propertySet: {
                    direction: {
                      x: -1.0,
                      y: 0.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                },
                {
                  $id: '10',
                  connectionids: [
                    '0c1b004d-86d5-44a8-a008-9ffe905bfc43'
                  ],
                  id: '0804bf40-e6bf-420d-ad01-aea918128f76',
                  propertySet: {
                    direction: {
                      x: 6.123233995736766e-17,
                      y: 1.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                }
              ],
              id: '8b7c7a68-2d57-4938-8ce0-a336b32e8693',
              propertySet: {
                ismainelement: true,
                category: 1,
                length1: 270.0,
                length2: 270.0,
                trimbleid: '3682a25c-2174-4ad9-88ac-0272eea3f728'
              }
            },
            {
              connectors: [
                {
                  $id: '11',
                  connectionids: [
                    '45f75417-68e2-4a58-9cbd-56756dbdb740'
                  ],
                  id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
                  propertySet: {
                    direction: {
                      x: -1.6081226496766366e-16,
                      y: 1.0,
                      z: 6.123233995736766e-17
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 6000.0,
                isInputElement: true
              }
            },
            {
              connectors: [
                {
                  $id: '12',
                  connectionids: [
                    '0c1b004d-86d5-44a8-a008-9ffe905bfc43'
                  ],
                  id: 'f12ff422-3dd8-4ea4-a937-694a470d0348.0',
                  propertySet: {
                    direction: {
                      x: -5.66553889764798e-16,
                      y: 0.0,
                      z: -1.0
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'f12ff422-3dd8-4ea4-a937-694a470d0348',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 1599.9999999999998,
                isInputElement: true
              }
            }
          ],
          connections: [
            {
              connectors: [
                {
                  $ref: '11'
                },
                {
                  $ref: '9'
                }
              ],
              id: '45f75417-68e2-4a58-9cbd-56756dbdb740',
              propertySet: {}
            },
            {
              connectors: [
                {
                  $ref: '12'
                },
                {
                  $ref: '10'
                }
              ],
              id: '0c1b004d-86d5-44a8-a008-9ffe905bfc43',
              propertySet: {}
            }
          ],
          id: '6bbd7922-0c3a-426f-9042-0b557209c5af',
          propertySet: {}
        },
        {
          elements: [
            {
              connectors: [
                {
                  $id: '13',
                  connectionids: [
                    'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
                  ],
                  id: '805597ea-8c1c-4958-9d26-a52d4d9c53ac',
                  propertySet: {
                    direction: {
                      x: -1.0,
                      y: 0.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                },
                {
                  $id: '14',
                  connectionids: [
                    '5d85ad2a-7146-460d-86cf-8bd0b5040333'
                  ],
                  id: '8a99d308-7ab4-4842-9db5-2a04b2f11502',
                  propertySet: {
                    direction: {
                      x: 6.123233995736766e-17,
                      y: 1.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                }
              ],
              id: '9aacdae9-b66f-467e-8a5e-c89e244b7341',
              propertySet: {
                ismainelement: true,
                category: 1,
                length1: 270.0,
                length2: 270.0,
                trimbleid: '4eb9bda7-e84b-405c-aa5c-79d42004ee57'
              }
            },
            {
              connectors: [
                {
                  $id: '15',
                  connectionids: [
                    'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
                  ],
                  id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
                  propertySet: {
                    direction: {
                      x: -1.6081226496766366e-16,
                      y: 1.0,
                      z: 6.123233995736766e-17
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 6000.0,
                isInputElement: true
              }
            },
            {
              connectors: [
                {
                  $id: '16',
                  connectionids: [
                    '5d85ad2a-7146-460d-86cf-8bd0b5040333'
                  ],
                  id: 'f12ff422-3dd8-4ea4-a937-694a470d0348.0',
                  propertySet: {
                    direction: {
                      x: -5.66553889764798e-16,
                      y: 0.0,
                      z: -1.0
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'f12ff422-3dd8-4ea4-a937-694a470d0348',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 1599.9999999999998,
                isInputElement: true
              }
            }
          ],
          connections: [
            {
              connectors: [
                {
                  $ref: '15'
                },
                {
                  $ref: '13'
                }
              ],
              id: 'e9345eb7-cf4c-49b4-b97e-60df78e8439d',
              propertySet: {}
            },
            {
              connectors: [
                {
                  $ref: '16'
                },
                {
                  $ref: '14'
                }
              ],
              id: '5d85ad2a-7146-460d-86cf-8bd0b5040333',
              propertySet: {}
            }
          ],
          id: '5fe02496-1c2c-4fce-9cd8-81ab1ea4a67d',
          propertySet: {}
        }
      ],
      id: '2a8fbf2b-1173-41c3-bb15-c3392f5c423f',
      propertySet: {
        productlines: [
          '39a9f6b8-6e0b-47a2-adf8-54da0a038ad9',
          '39a9f6b8-6e0b-47a2-adf8-54da0a038ad9'
        ],
        intersectionpoint: {
          x: 2140.420963401647,
          y: 6000.0,
          z: 1.7053025658242404e-13
        }
      }

    };
  }

  static get solutionsResults() {
    return [{
      solutions: [
        {
          elements: [
            {
              connectors: [
                {
                  $id: '1',
                  connectionids: [
                    '1ac7d57c-d1b9-4728-9679-c320747399d5'
                  ],
                  id: 'a2fe442d-5e34-461b-94e8-e5a938ad3d45',
                  propertySet: {
                    direction: {
                      x: -1.0,
                      y: 0.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                },
                {
                  $id: '2',
                  connectionids: [
                    '39e4f25b-56ea-4859-b578-216bcd50d5c4'
                  ],
                  id: '41b00cc3-a860-4318-b188-501b9b9e7ac1',
                  propertySet: {
                    direction: {
                      x: 6.123233995736766e-17,
                      y: 1.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                }
              ],
              id: '22ae67c9-abad-4833-b441-bfe48ec2b1d9',
              propertySet: {
                ismainelement: true,
                category: 1,
                length1: 152.5,
                length2: 152.5,
                trimbleid: 'fe18ac17-556f-401a-8dc7-24c0e6c5ba7f'
              }
            },
            {
              connectors: [
                {
                  $id: '3',
                  connectionids: [
                    '1ac7d57c-d1b9-4728-9679-c320747399d5'
                  ],
                  id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
                  propertySet: {
                    direction: {
                      x: -1.6081226496766366e-16,
                      y: 1.0,
                      z: 6.123233995736766e-17
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 6000.0,
                isInputElement: true
              }
            },
            {
              connectors: [
                {
                  $id: 4,
                  connectionids: [
                    '39e4f25b-56ea-4859-b578-216bcd50d5c4'
                  ],
                  id: 'f12ff422-3dd8-4ea4-a937-694a470d0348.0',
                  propertySet: {
                    direction: {
                      x: -5.66553889764798e-16,
                      y: 0.0,
                      z: -1.0
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'f12ff422-3dd8-4ea4-a937-694a470d0348',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 1599.9999999999998,
                isInputElement: true
              }
            }
          ],
          connections: [
            {
              connectors: [
                {
                  $ref: '3'
                },
                {
                  $ref: '1'
                }
              ],
              id: '1ac7d57c-d1b9-4728-9679-c320747399d5',
              propertySet: {}
            },
            {
              connectors: [
                {
                  $ref: '4'
                },
                {
                  $ref: '2'
                }
              ],
              id: '39e4f25b-56ea-4859-b578-216bcd50d5c4',
              propertySet: {}
            }
          ],
          id: '9a48b2b3-9a4a-4cb4-b09c-acd4d009358b',
          propertySet: {}
        },
        {
          elements: [
            {
              connectors: [
                {
                  $id: '5',
                  connectionids: [
                    'b140aa7f-609d-45c3-b858-5cf591ec950b'
                  ],
                  id: '2d3ab1eb-a6e7-4b30-89d9-bb85212f4872',
                  propertySet: {
                    direction: {
                      x: -1.0,
                      y: 0.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                },
                {
                  $id: 6,
                  connectionids: [
                    '7f776cf9-657b-433b-9bc9-bd3e0fa300aa'
                  ],
                  id: 'ae7f6a1d-61ed-4a74-8ba6-7499a8167d84',
                  propertySet: {
                    direction: {
                      x: 6.123233995736766e-17,
                      y: 1.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                }
              ],
              id: 'b0bad2a2-994e-4dff-9491-79148501a723',
              propertySet: {
                ismainelement: true,
                category: 1,
                length1: 152.5,
                length2: 152.5,
                trimbleid: '97f51141-9253-44f3-882f-c0cdccc2a0b7'
              }
            },
            {
              connectors: [
                {
                  $id: '7',
                  connectionids: [
                    'b140aa7f-609d-45c3-b858-5cf591ec950b'
                  ],
                  id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
                  propertySet: {
                    direction: {
                      x: -1.6081226496766366e-16,
                      y: 1.0,
                      z: 6.123233995736766e-17
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 6000.0,
                isInputElement: true
              }
            },
            {
              connectors: [
                {
                  $id: '8',
                  connectionids: [
                    '7f776cf9-657b-433b-9bc9-bd3e0fa300aa'
                  ],
                  id: 'f12ff422-3dd8-4ea4-a937-694a470d0348.0',
                  propertySet: {
                    direction: {
                      x: -5.66553889764798e-16,
                      y: 0.0,
                      z: -1.0
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'f12ff422-3dd8-4ea4-a937-694a470d0348',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 1599.9999999999998,
                isInputElement: true
              }
            }
          ],
          connections: [
            {
              connectors: [
                {
                  $ref: '7'
                },
                {
                  $ref: '5'
                }
              ],
              id: 'b140aa7f-609d-45c3-b858-5cf591ec950b',
              propertySet: {}
            },
            {
              connectors: [
                {
                  $ref: '8'
                },
                {
                  $ref: '6'
                }
              ],
              id: '7f776cf9-657b-433b-9bc9-bd3e0fa300aa',
              propertySet: {}
            }
          ],
          id: '7f7e3f73-0da5-4e40-b4fc-bdaec00d03bf',
          propertySet: {}
        },
        {
          elements: [
            {
              connectors: [
                {
                  $id: '9',
                  connectionids: [
                    '45f75417-68e2-4a58-9cbd-56756dbdb740'
                  ],
                  id: '421aef33-5a22-4132-a39a-4de865b71ba0',
                  propertySet: {
                    direction: {
                      x: -1.0,
                      y: 0.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                },
                {
                  $id: '10',
                  connectionids: [
                    '0c1b004d-86d5-44a8-a008-9ffe905bfc43'
                  ],
                  id: '0804bf40-e6bf-420d-ad01-aea918128f76',
                  propertySet: {
                    direction: {
                      x: 6.123233995736766e-17,
                      y: 1.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                }
              ],
              id: '8b7c7a68-2d57-4938-8ce0-a336b32e8693',
              propertySet: {
                ismainelement: true,
                category: 1,
                length1: 270.0,
                length2: 270.0,
                trimbleid: '3682a25c-2174-4ad9-88ac-0272eea3f728'
              }
            },
            {
              connectors: [
                {
                  $id: '11',
                  connectionids: [
                    '45f75417-68e2-4a58-9cbd-56756dbdb740'
                  ],
                  id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
                  propertySet: {
                    direction: {
                      x: -1.6081226496766366e-16,
                      y: 1.0,
                      z: 6.123233995736766e-17
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 6000.0,
                isInputElement: true
              }
            },
            {
              connectors: [
                {
                  $id: '12',
                  connectionids: [
                    '0c1b004d-86d5-44a8-a008-9ffe905bfc43'
                  ],
                  id: 'f12ff422-3dd8-4ea4-a937-694a470d0348.0',
                  propertySet: {
                    direction: {
                      x: -5.66553889764798e-16,
                      y: 0.0,
                      z: -1.0
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'f12ff422-3dd8-4ea4-a937-694a470d0348',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 1599.9999999999998,
                isInputElement: true
              }
            }
          ],
          connections: [
            {
              connectors: [
                {
                  $ref: '11'
                },
                {
                  $ref: '9'
                }
              ],
              id: '45f75417-68e2-4a58-9cbd-56756dbdb740',
              propertySet: {}
            },
            {
              connectors: [
                {
                  $ref: '12'
                },
                {
                  $ref: '10'
                }
              ],
              id: '0c1b004d-86d5-44a8-a008-9ffe905bfc43',
              propertySet: {}
            }
          ],
          id: '6bbd7922-0c3a-426f-9042-0b557209c5af',
          propertySet: {}
        },
        {
          elements: [
            {
              connectors: [
                {
                  $id: '13',
                  connectionids: [
                    'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
                  ],
                  id: '805597ea-8c1c-4958-9d26-a52d4d9c53ac',
                  propertySet: {
                    direction: {
                      x: -1.0,
                      y: 0.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                },
                {
                  $id: '14',
                  connectionids: [
                    '5d85ad2a-7146-460d-86cf-8bd0b5040333'
                  ],
                  id: '8a99d308-7ab4-4842-9db5-2a04b2f11502',
                  propertySet: {
                    direction: {
                      x: 6.123233995736766e-17,
                      y: 1.0,
                      z: 0.0
                    },
                    connectiontype: 1,
                    diameter: 114.3
                  }
                }
              ],
              id: '9aacdae9-b66f-467e-8a5e-c89e244b7341',
              propertySet: {
                ismainelement: true,
                category: 1,
                length1: 270.0,
                length2: 270.0,
                trimbleid: '4eb9bda7-e84b-405c-aa5c-79d42004ee57'
              }
            },
            {
              connectors: [
                {
                  $id: '15',
                  connectionids: [
                    'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
                  ],
                  id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
                  propertySet: {
                    direction: {
                      x: -1.6081226496766366e-16,
                      y: 1.0,
                      z: 6.123233995736766e-17
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 6000.0,
                isInputElement: true
              }
            },
            {
              connectors: [
                {
                  $id: '16',
                  connectionids: [
                    '5d85ad2a-7146-460d-86cf-8bd0b5040333'
                  ],
                  id: 'f12ff422-3dd8-4ea4-a937-694a470d0348.0',
                  propertySet: {
                    direction: {
                      x: -5.66553889764798e-16,
                      y: 0.0,
                      z: -1.0
                    },
                    origin: {
                      x: 2140.420963401647,
                      y: 6000.0,
                      z: 1.7053025658242404e-13
                    },
                    diameter: 114.3,
                    connectiontype: 1,
                    connectortype: 1,
                    systemtype: ''
                  }
                }
              ],
              id: 'f12ff422-3dd8-4ea4-a937-694a470d0348',
              propertySet: {
                category: 9,
                trimbleid: 'd481036f-863b-42ca-8a61-1f45d672a874',
                pipelength: 1599.9999999999998,
                isInputElement: true
              }
            }
          ],
          connections: [
            {
              connectors: [
                {
                  $ref: '15'
                },
                {
                  $ref: '13'
                }
              ],
              id: 'e9345eb7-cf4c-49b4-b97e-60df78e8439d',
              propertySet: {}
            },
            {
              connectors: [
                {
                  $ref: '16'
                },
                {
                  $ref: '14'
                }
              ],
              id: '5d85ad2a-7146-460d-86cf-8bd0b5040333',
              propertySet: {}
            }
          ],
          id: '5fe02496-1c2c-4fce-9cd8-81ab1ea4a67d',
          propertySet: {}
        }
      ],
      id: '2a8fbf2b-1173-41c3-bb15-c3392f5c423f',
      propertySet: {
        productlines: [
          '39a9f6b8-6e0b-47a2-adf8-54da0a038ad9',
          '39a9f6b8-6e0b-47a2-adf8-54da0a038ad9'
        ],
        intersectionpoint: {
          x: 2140.420963401647,
          y: 6000.0,
          z: 1.7053025658242404e-13
        }
      }

    }];
  }

  static get noSolutionsResult() {
    return {
      solutions: [],
      Id: '8a080506-2250-492d-b5a7-8b8d7c208a15',
      propertySet: {
        productLines: ['aaff56db-106d-4449-9b97-4131d94db27c', 'aaff56db-106d-4449-9b97-4131d94db27c'],
        intersectionPoint: { X: 11700.963109289465, Y: 7185.6560783378227, Z: -3.637978807091713E-12 }
      }
    };
  }

  static get noSolutionResults() {
    return [{
      solutions: [],
      Id: '8a080506-2250-492d-b5a7-8b8d7c208a15',
      propertySet: {
        productLines: ['aaff56db-106d-4449-9b97-4131d94db27c', 'aaff56db-106d-4449-9b97-4131d94db27c'],
        intersectionPoint: { X: 11700.963109289465, Y: 7185.6560783378227, Z: -3.637978807091713E-12 }
      }
    }];
  }

  static get elementsDirectConnection() {
    return [
      {
        connectors: [
          {
            $id: '13',
            connectionids: [
              'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
            ],
            id: '805597ea-8c1c-4958-9d26-a52d4d9c53ac',
            propertySet: {
              direction: {
                x: -1.0,
                y: 0.0,
                z: 0.0
              },
              connectiontype: 1,
              diameter: 114.3
            }
          },
          {
            $id: '14',
            connectionids: [
              '5d85ad2a-7146-460d-86cf-8bd0b5040333'
            ],
            id: '8a99d308-7ab4-4842-9db5-2a04b2f11502',
            propertySet: {
              direction: {
                x: 6.123233995736766e-17,
                y: 1.0,
                z: 0.0
              },
              connectiontype: 1,
              diameter: 114.3
            }
          }
        ],
        id: '9aacdae9-b66f-467e-8a5e-c89e244b7341',
        propertySet: {
          ismainelement: true,
          category: 1,
          length1: 270.0,
          length2: 270.0,
          trimbleId: '4eb9bda7-e84b-405c-aa5c-79d42004ee57'
        }
      },
      {
        connectors: [
          {
            $id: '15',
            connectionids: [
              'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
            ],
            id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
            propertySet: {
              direction: {
                x: -1.6081226496766366e-16,
                y: 1.0,
                z: 6.123233995736766e-17
              },
              origin: {
                x: 2140.420963401647,
                y: 6000.0,
                z: 1.7053025658242404e-13
              },
              diameter: 114.3,
              connectiontype: 1,
              connectortype: 1,
              systemtype: ''
            }
          }
        ],
        id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
        propertySet: {
          category: 9,
          trimbleId: 'd481036f-863b-42ca-8a61-1f45d672a874',
          pipelength: 6000.0,
          isInputElement: true
        }
      }
    ]
  }

  static get elementsWithArticles() {
    return [
      {
        connectors: [
          {
            $id: '13',
            connectionids: [
              'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
            ],
            id: '805597ea-8c1c-4958-9d26-a52d4d9c53ac',
            propertySet: {
              direction: {
                x: -1.0,
                y: 0.0,
                z: 0.0
              },
              connectiontype: 1,
              diameter: 114.3
            }
          },
          {
            $id: '14',
            connectionids: [
              '5d85ad2a-7146-460d-86cf-8bd0b5040333'
            ],
            id: '8a99d308-7ab4-4842-9db5-2a04b2f11502',
            propertySet: {
              direction: {
                x: 6.123233995736766e-17,
                y: 1.0,
                z: 0.0
              },
              connectiontype: 1,
              diameter: 114.3
            }
          }
        ],
        id: '9aacdae9-b66f-467e-8a5e-c89e244b7341',
        propertySet: {
          ismainelement: true,
          category: 1,
          length1: 270.0,
          length2: 270.0,
          trimbleId: '4eb9bda7-e84b-405c-aa5c-79d42004ee57'
        }
      },
      {
        connectors: [
          {
            $id: '15',
            connectionids: [
              'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
            ],
            id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
            propertySet: {
              direction: {
                x: -1.6081226496766366e-16,
                y: 1.0,
                z: 6.123233995736766e-17
              },
              origin: {
                x: 2140.420963401647,
                y: 6000.0,
                z: 1.7053025658242404e-13
              },
              diameter: 114.3,
              connectiontype: 1,
              connectortype: 1,
              systemtype: ''
            }
          }
        ],
        id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c',
        propertySet: {
          category: 9,
          trimbleId: 'd481036f-863b-42ca-8a61-1f45d672a874',
          pipelength: 6000.0,
          isInputElement: true
        }
      },
      {
        connectors: [
          {
            $id: '15',
            connectionids: [
              'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
            ],
            id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
            propertySet: {
              direction: {
                x: -1.6081226496766366e-16,
                y: 1.0,
                z: 6.123233995736766e-17
              },
              origin: {
                x: 2140.420963401647,
                y: 6000.0,
                z: 1.7053025658242404e-13
              },
              diameter: 114.3,
              connectiontype: 1,
              connectortype: 1,
              systemtype: ''
            }
          }
        ],
        id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0e',
        propertySet: {
          category: 9,
          trimbleId: 'd481036f-863b-42ca-8a61-1f45d672a874',
          pipelength: 6000.0,
          isInputElement: false
        }
      },
      {
        connectors: [
          {
            $id: '15',
            connectionids: [
              'e9345eb7-cf4c-49b4-b97e-60df78e8439d'
            ],
            id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0c.1',
            propertySet: {
              direction: {
                x: -1.6081226496766366e-16,
                y: 1.0,
                z: 6.123233995736766e-17
              },
              origin: {
                x: 2140.420963401647,
                y: 6000.0,
                z: 1.7053025658242404e-13
              },
              diameter: 114.3,
              connectiontype: 1,
              connectortype: 1,
              systemtype: ''
            }
          }
        ],
        id: 'b2aaf1d8-dabc-4bde-b66b-fab7384d9e0d',
        propertySet: {
          category: 9,
          trimbleId: 'd481036f-863b-42ca-8a61-1f45d672a874',
          pipelength: 6000.0,
          isInputElement: false
        }
      }
    ]
  }
}