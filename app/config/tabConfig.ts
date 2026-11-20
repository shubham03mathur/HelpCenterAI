import type { tabElement } from "@/app/types/commonTypes";
import QueryForm from "../components/Form/QueryForm";
import { customerSection, workspaceSection } from "../components/Hero/Hero";
import MailList from "../components/MailBox/MailList";

export const tabConfig: tabElement[] = [
  {
    id: "Portal",
    name: "Customer Portal",
    heroElement: customerSection,
    component: QueryForm
  },
  {
    id: "Workspace",
    name: "Support workspace",
    heroElement: workspaceSection,
    component: MailList
  }
];
