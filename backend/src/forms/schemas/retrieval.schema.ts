export const RetrievalFormSchema = {
  type: 'RETRIEVAL',
  title: 'Equipment Retrieval Form',
  description: 'LIT Retrieval Form',
  fields: [
    {
      id: 'accountDetails',
      type: 'group',
      label: 'Account Details',
      fields: [
        { id: 'accountName', label: 'Account Name', type: 'text', required: true },
        { id: 'date', label: 'Date', type: 'date', required: true },
        { id: 'circuitId', label: 'Circuit ID', type: 'text', required: true },
        { id: 'region', label: 'Region', type: 'text', required: true },
      ],
    },
    {
      id: 'itemsRetrieved',
      type: 'array',
      label: 'Items Retrieved',
      itemSchema: [
        { id: 'circuitId', label: 'Circuit ID', type: 'text' },
        { id: 'itemDescription', label: 'Items Retrieved', type: 'text' },
        { id: 'condition', label: 'Item Conditions', type: 'select', options: ['Good', 'Faulty', 'Damaged'] },
        { id: 'retrievalDate', label: 'Retrieval Date', type: 'date' },
      ],
    },
    {
      id: 'customerAcceptance',
      type: 'group',
      label: 'Customer Acceptance',
      description: 'I hereby certify that above mentioned equipment has been taken.',
      fields: [
        { id: 'customerName', label: 'Name', type: 'text', required: true },
        { id: 'customerSignature', label: 'Signature', type: 'signature', required: true },
        { id: 'date', label: 'Date', type: 'date', required: true },
      ],
    },
    {
      id: 'internalSignatures',
      type: 'group',
      label: 'Internal Signatures',
      fields: [
        { id: 'serviceDelivery', label: 'Service Delivery Department', type: 'signature', required: true },
        { id: 'storesDept', label: 'Stores Department', type: 'signature', required: true },
      ],
    },
  ],
};
