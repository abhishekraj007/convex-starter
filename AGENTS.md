# Important

- Divide logics and UI into hooks and components.
- Keep files and component maintable and shorts, devide into multiple if required.
- Always seperate UI and logics into components and hooks.
- Do not use useCallback unless necessary.
- Write layout and components that should work in both light and dark mode.
- Layout and components should be mobile first and responsive.
- Do not write documentation .md file untill neccessary and it's a big feature.
- **ALWAYS check heroui-native MCP server for available components before using native React Native components**
- In this starter, **HeroUI Native is the established component system**. Prefer it over raw React Native or new community components. `@expo/ui` is installed only for the shared `ExpoBottomSheet` and `ExpoSwitch` wrappers. Do not use other `@expo/ui` components or migrate screens to Expo UI; HeroUI remains the visual design system.
- Prefer heroui-native components over native components when available (Button over Pressable, TextField over TextInput, Avatar for avatars, Card for cards, etc.)
- Use heroui-native list_components tool to see all available components before implementing UI
- **ALWAYS use expo-image for images in native apps** - provides caching, prefetching, and better performance. Use `cachePolicy="memory-disk"`, `contentFit="cover"`, and `transition` for smooth loading.
- **ALWAYS check relevant skills before starting any related task:**
  - For Expo UI, screens, theming, navigation, or animation: check `expo-overview` first, then `expo-native-ui`, `expo-design-system`, `expo-ui`, `expo-router`, or `expo-animation` as appropriate.
  - For React Native/Expo UI work: also check `vercel-react-native-skills` and `heroui-native`.
  - For lists: check `legend-list-best-practices` and the Native lists section below.
  - For Convex backend work: check `convex` (index skill that routes to sub-skills like convex-functions, convex-schema-validator, convex-agents, convex-best-practices, etc.)
  - For React/Next.js web development: check `vercel-react-best-practices`
  - For web UI design, accessibility, and UX audits: check `web-design-guidelines`
  - For building visually polished web interfaces, landing pages, or dashboards: check `frontend-design`
  - For upgrading Expo SDK or fixing dependency issues: check `upgrading-expo`
  - Read the SKILL.md file for each relevant skill before implementing
- **Web UI uses Vercel ui-sdk (`@ui-sdk/react` + `@ui-sdk/core`) in `apps/web` and `apps/admin`.** Before using ui-sdk, follow the ui-sdk skill if installed and read node_modules/@ui-sdk/react/docs/llms.txt. To build a new component, also search node_modules/@ui-sdk/react/docs/core.md by heading and read rendering.md next to it.
- never create markdown (`.md`) files after you're done unless it's a big feature and planning is required. NEVER!
- never user emojis in your replies.
- check convex rules and docs if you're working on convex based projects and not sure about something. For complex convex bugs/implementation, use convex MCP or exa search tool to access latest docs.
- **ALWAYS verify the latest official docs/changelogs before implementing or refactoring library/SDK usage (especially AI SDK, Convex, Next.js, Expo, and React), and prefer current APIs over deprecated ones.**
- Always make sure code you write is secure and not hackable
- **ALWAYS Only make changes that are directly requested. Keep solutions simple and focused.**
- **ALWAYS read and understand relevant files before proposing edits. Do not speculate about code you have not inspected.**

## Native lists (mandatory)

Both `@shopify/flash-list` v2 and `@legendapp/list` v3 are installed in `apps/native`. Both are JavaScript-only; neither requires a native rebuild. Pick by screen type and do not mix them on one screen.

| Screen type | Use | Why |
| --- | --- | --- |
| Standard feeds, media grids, masonry, catalogs, 200+ rows | `FlashList` from `@shopify/flash-list` | Default choice. Recycling is always on and large-list behavior is the most predictable. |
| Chat, AI streams, prompt history, rows that resize after render, `SectionList`, Expo Web parity | `LegendList` from `@legendapp/list/react-native` | Built for end-anchored scrolling, streaming/dynamic heights, sections, and web. |
| Fewer than ~20 static rows | `FlatList`, or map inside a `ScrollView` | No extra list machinery needed. Do not use a list library for settings-style content. |

Rules:

- **Default to FlashList.** If a screen needs LegendList, add a short comment explaining why.
- Never import LegendList from the package root. Use `@legendapp/list/react-native` (or its documented section-list/keyboard entrypoints).
- FlashList v2: do not pass `estimatedItemSize`; put padding in `contentContainerStyle`, not the outer `style`.
- LegendList: `recycleItems` is off by default. Enable it only when rows are recycling-safe (no uncontrolled inputs, media players, or item-owned animations). Use `useRecyclingState`/`useRecyclingEffect` for item-local state.
- For both: use a stable `keyExtractor`, a memoized row component with primitive props, `expo-image` with `recyclingKey`, and `contentInsetAdjustmentBehavior="automatic"` so native large titles collapse correctly.
- Never nest a vertical list inside a `ScrollView`. Use the list's own header/footer slots.
- Do not switch an existing screen between the two libraries without a concrete performance or behavior reason.

## Expo official skills vs this starter

Expo's official skills are installed in `.agents/skills`: `expo-overview`, `expo-project-structure`, `expo-router`, `expo-animation`, `expo-native-ui`, `expo-design-system`, `expo-ui`, and `expo-data-fetching`. Use them for guidance, but apply this repo's established stack where the advice conflicts.

| Topic | Expo official default | This starter |
| --- | --- | --- |
| Component source | Check `@expo/ui` first for sheets, pickers, sliders, toggles, menus, grouped forms | **HeroUI Native** is the visual design system. `@expo/ui` is limited to the shared `ExpoBottomSheet` and `ExpoSwitch` wrappers. |
| Styling | Inline styles / design tokens; `expo-native-ui` says CSS and Tailwind are not supported | **Uniwind + Tailwind tokens** (`global.css`, `themes/*.css`) are the source of truth. Keep using `className` and `useThemeColor`; do not add NativeWind or raw `PlatformColor` values. |
| Semantic colors | `Color.ios.*` / `Color.android.*` from `expo-router` | Custom HeroUI/Uniwind theme tokens, because the app supports Default, Lavender, Mint, and Sky themes. Do not mix `Color` into themed surfaces. |
| Icons | SF Symbols via `expo-symbols`, not `@expo/vector-icons` | Use `SymbolIcon` (SF Symbols with a lucide fallback) or lucide. `@expo/vector-icons` is allowed only for brand marks (Google/Apple) or legacy auth icons. |
| Sheets | `@expo/ui` `BottomSheet` | Use the shared `ExpoBottomSheet` wrapper for local sheets. Do not add `@gorhom/bottom-sheet` or a second sheet library. |
| Navigation | `expo-router` native stack/tabs/sheets | Same. Follow `expo-router` skill and the native tabs/stacks already implemented. |
| Lists | FlashList/FlatList; `@expo/ui` List is not virtualized | FlashList default, LegendList for chat/dynamic rows. See Native lists above. |
| Motion | Reanimated 4, Gesture Handler, haptics | Same. Follow `expo-animation` and the existing `haptics` helper. |
| Design tokens | Theme folder / tokens | Uniwind theme files plus HeroUI component conventions. Do not hardcode colors, spacing, or font sizes in screens. |
| Toggles | `@expo/ui` `Switch` | Use the shared `ExpoSwitch` wrapper. HeroUI switches are no longer used. |

- Settings/list screens use the HeroUI `ListGroup` pattern: small uppercase section headers, grouped rows, and hairlines. Never render list rows as `Button`s, pills, or individual cards.

For a brand-new greenfield Expo app outside this starter, follow Expo's `expo-overview` → `expo-ui`/`expo-native-ui` → `expo-design-system` defaults. This exception exists only because this repo already ships a complete HeroUI/Uniwind design system; adding a second one would be design-system drift.
