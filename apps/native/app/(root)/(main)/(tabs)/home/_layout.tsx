import { TabStack } from "@/components/tab-stack";
import { HeaderActions } from "@/components/header-actions";
import { useTranslation } from "@/hooks/use-translation";

export default function HomeLayout() {
  const { t } = useTranslation();

  return (
    <TabStack
      title={t("starter.tabs.home")}
      largeTitle
      headerRight={() => <HeaderActions />}
    />
  );
}
