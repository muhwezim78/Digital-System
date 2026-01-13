import { InstallationFormSchema } from './installation.schema';
import { TroubleshootFormSchema } from './troubleshoot.schema';
import { EhsFormSchema } from './ehs.schema';
import { RetrievalFormSchema } from './retrieval.schema';
import { StoreIssueFormSchema } from './store_issue.schema';

export const FormSchemas = {
  INSTALLATION: InstallationFormSchema,
  TROUBLESHOOT: TroubleshootFormSchema,
  EHS: EhsFormSchema,
  RETRIEVAL: RetrievalFormSchema,
  STORE_ISSUE: StoreIssueFormSchema,
};

export type FormType = keyof typeof FormSchemas;
