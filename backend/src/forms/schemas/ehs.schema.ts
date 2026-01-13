export const EhsFormSchema = {
  type: 'EHS',
  title: 'Daily Work Specific Risk Assessment',
  description: 'JT.IMS.R.ST.26',
  fields: [
    {
      id: 'documentDetails',
      type: 'group',
      label: 'Document Details',
      fields: [
        { id: 'date', label: 'Date', type: 'date', required: true },
        { id: 'engineerName', label: 'Engineer Name', type: 'text', required: true },
        { id: 'ltuNumber', label: 'LTU Number', type: 'text', required: false },
        { id: 'lugNumber', label: 'LUG Number', type: 'text', required: false },
      ],
    },
    {
      id: 'taskDescription',
      label: 'Task Description',
      type: 'textarea',
      required: true,
      placeholder: 'Describe the task to be performed',
    },
    {
      id: 'toolboxTalk',
      label: 'Toolbox Talk Conducted?',
      type: 'boolean',
      required: true,
    },
    {
      id: 'riskAssessment',
      type: 'array',
      label: 'Risk Assessment',
      itemSchema: [
        { id: 'activity', label: 'Activity Step', type: 'text' },
        { id: 'hazard', label: 'Hazard', type: 'text' },
        { id: 'riskLevel', label: 'Risk Level', type: 'select', options: ['High', 'Medium', 'Low'] },
        { id: 'controlMeasures', label: 'Control Measures', type: 'textarea' },
      ],
    },
    {
      id: 'ppeChecklist',
      type: 'checklist',
      label: 'PPE Checklist',
      items: [
        'Safety Helmet',
        'Safety Boots',
        'High Visibility Vest',
        'Safety Harness (for height)',
        'Gloves',
        'Eye Protection',
      ],
    },
    {
      id: 'signatures',
      type: 'group',
      label: 'Signatures',
      fields: [
        { id: 'engineerSignature', label: 'Engineer Signature', type: 'signature', required: true },
        { id: 'supervisorSignature', label: 'Supervisor Signature', type: 'signature', required: false },
      ],
    },
  ],
};
