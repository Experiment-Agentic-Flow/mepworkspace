//TODO: create model lib and move this there when data will be retrieved from server
export interface LayerTemplate {
  id: string;
  name: string;
  industry: string;
  description?: string;
}

export function getMockedLayerTemplates(): LayerTemplate[] {
  //Mocked data
  return [
    {
      id: 'layer-template-2',
      name: 'Layer Template 2',
      industry: 'Electrical',
      description:
        'Aonec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-3',
      name: 'Layer Template 3',
      industry: 'Electrical',
      description:
        'Bonec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-23',
      name: 'Layer Template 23',
      industry: 'Electrical',
      description:
        'Conec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-24',
      name: 'Layer Template 24',
      industry: 'Mechanical',
    },
    {
      id: 'layer-template-4',
      name: 'Layer Template 4',
      industry: 'Mechanical',
      description:
        'Eonec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },

    {
      id: 'layer-template-12',
      name: 'Layer Template 12',
      industry: 'Electrical',
      description:
        'Zonec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-11',
      name: 'Layer Template 11',
      industry: 'Electrical',
      description:
        'Zzonec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-5',
      name: 'Layer Template 5',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-14',
      name: 'Layer Template 14',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-15',
      name: 'Layer Template 15',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-9',
      name: 'Layer Template 9',
      industry: 'Electrical',
      description:
        'Aonec 1 mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-6',
      name: 'Layer Template 6',
      industry: 'Mechanical',
      description:
        'Aonec 10 mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-8',
      name: 'Layer Template 8',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-1',
      name: 'Layer Template 1',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-10',
      name: 'Layer Template 10',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-13',
      name: 'Layer Template 13',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-26',
      name: 'Layer Template 26',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-27',
      name: 'ZLayer Template 27',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-16',
      name: 'Layer Template 16',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-17',
      name: 'Layer Template 17',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-18',
      name: 'Layer Template 18',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-19',
      name: 'XLayer Template 19',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-20',
      name: 'Layer Template 20',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-21',
      name: 'Layer Template 21',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-22',
      name: 'ALayer Template 22',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-23',
      name: 'Layer Template 23',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-24',
      name: 'Layer Template 24',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-25',
      name: 'Layer Template 25',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-7',
      name: 'Layer Template 7',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-28',
      name: 'Layer Template 28',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-29',
      name: 'Layer Template 29',
      industry: 'Electrical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
    {
      id: 'layer-template-30',
      name: 'Layer Template 30',
      industry: 'Mechanical',
      description:
        'Donec mattis nisl quis augue pellentesque suscipit. Integer tempor sodales purus non posuere. Quisque eget magna tellus. Quisque tempus tortor id urna luctus elementum sit.',
    },
  ];
}
