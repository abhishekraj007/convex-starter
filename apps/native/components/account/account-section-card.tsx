import { ListGroup, Separator } from "heroui-native";
import React from "react";
import { Text, View } from "react-native";

type AccountSectionCardProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export const AccountSectionCard = ({
  title,
  description,
  children,
}: AccountSectionCardProps) => {
  const items = React.Children.toArray(children);

  return (
    <View className="gap-2">
      <Text
        accessibilityRole="header"
        className="px-4 text-xs font-semibold uppercase tracking-wide text-muted"
      >
        {title}
      </Text>

      <ListGroup variant="secondary">
        {items.map((child, index) => (
          <React.Fragment key={index}>
            {index > 0 ? <Separator className="mx-4" /> : null}
            {child}
          </React.Fragment>
        ))}
      </ListGroup>

      {description ? (
        <Text className="px-4 text-xs leading-5 text-muted">{description}</Text>
      ) : null}
    </View>
  );
};
