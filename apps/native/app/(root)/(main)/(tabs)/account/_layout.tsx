import { TabStack } from "@/components/tab-stack";
import { useTranslation } from "@/hooks/use-translation";

export default function AccountLayout() {
  const { t } = useTranslation();

  return <TabStack title={t("starter.tabs.account")} />;
}
