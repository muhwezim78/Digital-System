export const StoreIssueFormSchema = {
  type: 'STORE_ISSUE',
  title: 'Materials and Tools Pick/Return Form',
  description: 'Record materials and tools picked or returned',
  fields: [
    {
      id: 'projectDetails',
      type: 'group',
      label: 'Project Details',
      fields: [
        { id: 'date', label: 'Date', type: 'date', required: true },
        { id: 'projectId', label: 'Project ID', type: 'text', required: true },
        { id: 'clientName', label: 'Client Name', type: 'text', required: true },
        { id: 'phoneNumber', label: 'Phone Number', type: 'text', required: true },
        { id: 'location', label: 'Location', type: 'text', required: true },
      ],
    },
    {
      id: 'materials',
      type: 'group',
      label: 'Materials',
      fields: [
        {
          id: 'router',
          label: 'Router',
          type: 'group',
          fields: [
            { id: 'routerSerial', label: 'Serial Number', type: 'text' },
            { id: 'routerQty', label: 'Qty', type: 'number' },
            { id: 'routerReturn', label: 'Return', type: 'boolean' },
            { id: 'routerUsed', label: 'Used', type: 'boolean' },
          ],
        },
        {
          id: 'radioUnit',
          label: 'Radio Unit',
          type: 'group',
          fields: [
            { id: 'radioSerial', label: 'Serial Number', type: 'text' },
            { id: 'radioQty', label: 'Qty', type: 'number' },
            { id: 'radioReturn', label: 'Return', type: 'boolean' },
            { id: 'radioUsed', label: 'Used', type: 'boolean' },
          ],
        },
        {
          id: 'radioAdapter',
          label: 'Radio Adapter',
          type: 'group',
          fields: [
            { id: 'adapterSerial', label: 'Serial Number', type: 'text' },
            { id: 'adapterQty', label: 'Qty', type: 'number' },
          ],
        },
        {
          id: 'dish',
          label: 'Dish (Antenna)',
          type: 'group',
          fields: [
            { id: 'dishSerial', label: 'Serial Number', type: 'text' },
            { id: 'dishQty', label: 'Qty', type: 'number' },
          ],
        },
        {
          id: 'cables',
          label: 'Cables & Accessories',
          type: 'group',
          fields: [
            { id: 'cat6Cable', label: 'CAT6 Cable (m)', type: 'number' },
            { id: 'rj45', label: 'RJ45 Connectors', type: 'number' },
            { id: 'cableTies', label: 'Cable Ties', type: 'number' },
            { id: 'clips', label: 'Clips', type: 'number' },
          ],
        },
      ],
    },
    {
      id: 'tools',
      type: 'checklist',
      label: 'Tools & PPE (Check if Available)',
      items: [
        'Drilling Machine',
        'Laptop',
        'Spanners',
        'Smartphone',
        'Pair of pliers',
        'Crimping tool',
        'Cable Tester',
        'Side Cutter',
        'Claw Hammer',
        'Allen keys',
        'PPE Kit (Reflector, Helmet, Body Harness, Gloves)',
      ],
    },
    {
      id: 'signatures',
      type: 'group',
      label: 'Signatures',
      fields: [
        {
          id: 'issuedBy',
          label: 'Issued and inspected by (Store)',
          type: 'signature',
          required: true,
        },
        {
          id: 'receivedBy',
          label: 'Picked/Returned by (Field Engineer)',
          type: 'signature',
          required: true,
        },
      ],
    },
  ],
};
