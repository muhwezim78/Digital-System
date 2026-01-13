export const TroubleshootFormSchema = {
  type: 'TROUBLESHOOT',
  title: 'Client Troubleshoot Form',
  description: 'LIT Troubleshoot Form',
  fields: [
    {
      id: 'accountDetails',
      type: 'group',
      label: 'Account Details',
      fields: [
        { id: 'accountName', label: 'Account Name', type: 'text', required: true },
        { id: 'date', label: 'Date', type: 'date', required: true },
        { id: 'caseNumber', label: 'Case Number', type: 'text', required: true },
        { id: 'region', label: 'Region', type: 'text', required: true },
      ],
    },
    {
      id: 'troubleshootDetails',
      type: 'group',
      label: 'Troubleshoot Details',
      fields: [
        { id: 'faultReported', label: 'Fault Reported', type: 'textarea', required: true },
        { id: 'finding', label: 'Finding', type: 'textarea', required: true },
        { id: 'resolution', label: 'Resolution', type: 'textarea', required: true },
      ],
    },
    {
      id: 'customerAcceptance',
      type: 'group',
      label: 'Customer Acceptance',
      description: 'We hereby certify that the installation and setup has been completed and the circuits mapped to the specifications.',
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
      ],
    },
    {
      id: 'photos',
      label: 'Site Photos',
      type: 'file',
      required: false,
      accept: 'image/*',
      multiple: true,
    },
  ],
};
