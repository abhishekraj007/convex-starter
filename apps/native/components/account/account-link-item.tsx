import { ListGroup, useThemeColor } from "heroui-native";
import type { LucideIcon } from "lucide-react-native";
import { useWindowDimensions } from "react-native";

type AccountLinkItemProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  onPress: () => void | Promise<void>;
};

export const AccountLinkItem = ({
  title,
  description,
  icon: Icon,
  onPress,
}: AccountLinkItemProps) => {
  const muted = useThemeColor("muted");
  const { fontScale } = useWindowDimensions();
  const iconSize = Math.round(22 * Math.min(fontScale, 1.6));

  return (
    <ListGroup.Item
      accessibilityRole="button"
      accessibilityLabel={description ? `${title}. ${description}` : title}
      onPress={() => {
        void onPress();
      }}
    >
      <ListGroup.ItemPrefix>
        <Icon size={iconSize} color={muted} />
      </ListGroup.ItemPrefix>
      <ListGroup.ItemContent>
        <ListGroup.ItemTitle>{title}</ListGroup.ItemTitle>
        {description ? (
          <ListGroup.ItemDescription>{description}</ListGroup.ItemDescription>
        ) : null}
      </ListGroup.ItemContent>
      <ListGroup.ItemSuffix />
    </ListGroup.Item>
  );
};
