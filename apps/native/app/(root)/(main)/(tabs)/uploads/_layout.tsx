import { TabStack } from "@/components/tab-stack";
import { useTranslation } from "@/hooks/use-translation";

export default function UploadsLayout() {
  const { t } = useTranslation();

  return <TabStack title={t("starter.tabs.uploads")} />;
}
