---
name: best-in-class-ios-expo-rn
description: Use when building, designing, or reviewing an iOS app built with Expo / React Native (expo-router, EAS) for native polish, accessibility, UX, and iOS platform features — e.g. auditing a screen, adding VoiceOver/Dynamic Type support, haptics, sheets, menus, paywalls, widgets, Live Activities, App Intents/Siri, share extensions, or doing a pre-release quality review. Distilled from Jordan Morgan's "A Best-in-Class iOS App" (bestinclassiosapp.com), translated to the Expo/RN way.
---

# Best-in-Class iOS App: Expo / React Native edition

> **Source & caveats.**
> - This is paraphrased from *A Best-in-Class iOS App* by Jordan Morgan (https://www.bestinclassiosapp.com, 58th edition, iOS 17/18-era APIs) and translated into Expo/RN practice. The principles are his; the RN mappings are mine.
> - **Versions move fast.** These notes were checked against npm and docs.expo.dev on 2026-11-30. At that point the latest `expo` was **58.1** and first-party `expo-*` packages were 58.x. If your app is on **SDK 56**, some items below need SDK 57/58 or are alpha; they're marked ⚠️.
> - Always install with `npx expo install <pkg>` so the SDK-matched version is picked. Check docs.expo.dev for your SDK version before relying on a prop name.
> - Features marked **[Swift target]** can't be done in JS alone. You need a native target or module (see *Native escape hatches*).

## How to use this skill
- **Building:** before writing a screen, skim the matching sections: Accessibility, then Design, then UX, then platform.
- **Reviewing:** run the **review checklist** at the end and cite a section for each finding.
- **Defaults:**
  - Native stack and native tabs via expo-router.
  - `PlatformColor` semantic colors and system text sizes.
  - SF Symbols via `expo-symbols`.
  - Native menus and sheets.
  - The `expo-*` module before a JS look-alike.
- **"Sacrifice features, never quality."** RN makes it easy to ship a web-looking app. Stock *native* components are what make it feel iOS.
- **Development builds** (`expo-dev-client`) are needed for most items here; Expo Go is not enough. **Judge performance only in Release builds**, e.g. `npx expo run:ios --configuration Release` or a TestFlight build.

## Verified package map (npm, 2026-11-30)
| Need | Package | Status |
|---|---|---|
| Haptics | `expo-haptics` | first-party |
| Images (cache, downscale, blurhash, recycling) | `expo-image` | first-party |
| Fast lists | `@shopify/flash-list` v2 (New Arch only), `@legendapp/list` 3.x (JS-only), `FlatList` | 3rd-party; see the decision guide |
| Animation | `react-native-reanimated` 4.x + `react-native-worklets` | Software Mansion; New Arch only |
| Gestures | `react-native-gesture-handler` | Software Mansion |
| Routing, native stack/tabs, sheets, deep links | `expo-router`, `expo-linking` | first-party |
| Notifications | `expo-notifications` | first-party |
| Review prompt | `expo-store-review` | first-party |
| Locale info | `expo-localization` + `i18next`/`react-i18next` (or `use-intl`/Lingui) | first-party + 3rd |
| SF Symbols | `expo-symbols` (`SymbolView`) | first-party |
| Blur / Liquid Glass | `expo-blur`, `expo-glass-effect` (`GlassView`, iOS 26+) | first-party |
| Native SwiftUI components in RN | `@expo/ui` (`@expo/ui/swift-ui`: Host, Form, Picker, BottomSheet, ContextMenu, Toggle…) | first-party, young API; see the decision guide |
| Native menus | `zeego` (wraps `react-native-ios-context-menu` + `@react-native-menu/menu`) | 3rd-party |
| Share | `Share` (RN core), `expo-sharing` (files) | core / first-party |
| Quick Look | no maintained Expo module (`react-native-quick-look` is abandoned, from 2016) | ⚠️ use the Swift module (below) |
| Purchases | `react-native-purchases` + `react-native-purchases-ui` (RevenueCat), or `react-native-iap` (v17, Nitro) | 3rd-party |
| Live Photos | `expo-live-photo` (`LivePhotoView`) | first-party, iOS only |
| Sign in with Apple | `expo-apple-authentication` | first-party |
| Keychain | `expo-secure-store` | first-party |
| Biometrics | `expo-local-authentication` | first-party |
| Background work | `expo-background-task` (BGTaskScheduler) | first-party |
| OTA updates | `expo-updates` | first-party |
| Splash | `expo-splash-screen` | first-party |
| Keyboard | `react-native-keyboard-controller` | 3rd-party |
| Widgets + Live Activities (in TS/JSX) | `expo-widgets` (uses `@expo/ui/swift-ui`) | first-party; SDK 56 has 56.0.x, but check its docs for your SDK |
| Widgets/extensions/App Clips in Swift | `@bacons/apple-targets` (`npx create-target`) | Evan Bacon, widely used |
| App Intents / Siri / Shortcuts | `expo-app-intents` | ⚠️ first-party but **alpha** (0.5.x). Documented only from **SDK 58** (no SDK 56/57 docs page), so on SDK 56 use a Swift target |
| Quick Actions + alt icons | `expo-quick-actions` | Evan Bacon |
| Share extension | `expo-share-extension` (RN UI inside the extension) or `expo-share-intent` (open the app with shared content) | 3rd-party |
| Spotlight | `expo-spotlight` (small, 0.1.x) / `react-native-spotlight-search` | ⚠️ low adoption; consider your own Swift module |
| Live Activities only | `expo-live-activity` (Software Mansion Labs, 0.4) | ⚠️ labs; `expo-widgets` now covers this |
| Printing | `expo-print` (AirPrint) | first-party |
| Battery / Low Power | `expo-battery` (`useLowPowerMode`) | first-party |
| ATT | `expo-tracking-transparency` | first-party |
| Maps | `expo-maps` (Apple Maps on iOS) / `react-native-maps` | first-party / 3rd |
| Screenshot protection | `expo-screen-capture` | first-party |

## Modern library decision guide (checked 2026-11-30)
> "Status" means what the docs or README say for the latest release. On **SDK 56** things can differ: older docs labeled several of these beta/alpha. Open `docs.expo.dev/versions/v56.0.0/...` for your SDK.

### Expo UI: `@expo/ui/swift-ui` (real SwiftUI views inside RN)
- **What it is:** SwiftUI components rendered via `UIHostingController`. Every tree must sit inside a **`<Host>`**, sized with `style` or `matchContents`, where Yoga/flexbox no longer applies; lay out with `HStack`/`VStack`. To put RN views back inside, use `RNHostView`. Modifiers come from `@expo/ui/swift-ui/modifiers` (`frame`, `padding`, `pickerStyle`, `tag`, `glassEffect`, `buttonStyle`, `foregroundStyle`, …).
- **Components (SDK 58 docs):** Alert, BottomSheet, Button, ColorPicker, ConfirmationDialog, ContextMenu, ControlGroup, DatePicker, DisclosureGroup, Divider, Form, Gauge, Group, Host, HStack/VStack/ZStack, Image (SF Symbols), Label, LazyVStack/LazyHStack, Link, List, Menu, NavigationStack, NavigationSplitView, Overlay, Picker, Popover, ProgressView, RNHostView, ScrollView, Section, SecureField, Slider, Spacer, SwipeActions, TabView, Text, TextField, Toggle, Toolbar, plus the `useNativeState` hook. There is also a cross-platform "Universal" layer and `@expo/ui/jetpack-compose`.
- **Status:** first-party and versioned with the SDK (58.0.x). The latest docs carry no beta banner, but the API is young and changes between SDKs ⚠️. Pin to your SDK and read that SDK's page.
- **Use it for:**
  - **Settings screens** (`Form` + `Section` + `Toggle` look exactly like iOS Settings, Dynamic Type and accessibility included).
  - **Native pickers** (segmented, menu, wheel), `DatePicker`, `Slider`, `Gauge`, `ProgressView`.
  - `ConfirmationDialog`/`Alert`.
  - SwiftUI-styled `ContextMenu`/`Menu` on small controls.
- **Don't use it for:** whole scrolling feeds of RN content (keep FlashList/Legend List), or places where you need RN gestures and animations across the boundary.
```tsx
import { Host, Form, Section, Toggle, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';
<Host style={{ flex: 1 }}>
  <Form>
    <Section title="Workout">
      <Toggle label="Haptics" isOn={haptics} onIsOnChange={setHaptics} />
      <Picker label="Units" modifiers={[pickerStyle('segmented')]} selection={units} onSelectionChange={setUnits}>
        {['kg', 'lb'].map(u => <Text key={u} modifiers={[tag(u)]}>{u}</Text>)}
      </Picker>
    </Section>
  </Form>
</Host>
```
- `BottomSheet` (`isPresented`/`onIsPresentedChange`, with an `anchor` control) is a SwiftUI sheet. For **route-level** sheets, prefer expo-router `presentation: 'formSheet'` + detents, which gives deep links and back behavior. Use `BottomSheet` for small local sheets.
- `ContextMenu` (`ContextMenu.Items` + `ContextMenu.Trigger`) works well when the trigger is itself SwiftUI. For menus on arbitrary RN views (cells, images), **zeego** is still the simpler choice.

### Lists: FlashList v2 vs Legend List vs FlatList
| | `@shopify/flash-list` v2 (2.3.x) | `@legendapp/list` (3.x) | `FlatList` |
|---|---|---|---|
| Arch | **New Architecture only**, JS-only, recycling | 100% JS, works on both architectures | core |
| Sizing | No estimates needed in v2 | Dynamic sizes as a design goal | `getItemLayout` for speed |
| Extras | Masonry, `getItemType` pools, maintain visible position (default) | `recycleItems` (opt-in), `maintainScrollAtEnd`, bidirectional infinite lists, chat without `inverted` | — |
| Pick when | Default for feeds and grids (workout library, photo grids via masonry) | Chat or AI-prompt history, bidirectional infinite scroll, lists with very variable heights; benchmark against FlashList | Short, simple lists |
- With any recycling list: memoize rows, keep state out of recycled rows (or key it by id), and set `expo-image` `recyclingKey`. **Benchmark in Release** on an old device before switching libraries.

### Liquid Glass & materials
- `expo-glass-effect`:
  - `<GlassView glassEffectStyle="regular" | "clear" | { style, animate, animationDuration }>`.
  - `<GlassContainer spacing>` merges neighbouring glass views.
  - `isLiquidGlassAvailable()` checks the OS, compiler, and `UIDesignRequiresCompatibility`.
- iOS 26+ only; it falls back to a plain `View` elsewhere, so **provide your own fallback** (e.g. `expo-blur`).
- Gotcha: `opacity: 0` on the view or a parent kills the effect; animate with `glassEffectStyle.animate` instead.
- Swap to opaque when Reduce Transparency is on.
- Use glass for floating controls and toolbars, never behind body text.
- Native tabs and native headers adopt Liquid Glass automatically on iOS 26.
- `@expo/ui` also has a `glassEffect` modifier.

### Navigation
- **expo-router native tabs:**
  - `expo-router/native-tabs` on SDK 58+; `expo-router/unstable-native-tabs` on SDK 54–57 ⚠️ (unstable there).
  - They give a real UITabBar, SF Symbol icons (`sf="…"`), Liquid Glass, and minimize-on-scroll on iOS 26.
  - Use them over JS tabs unless you need a heavily custom bar.
- **Native stack** with large titles, `headerSearchBarOptions`, and `formSheet` detents.
- **`Link.AppleZoom`** zoom transition: alpha, SDK 55+ ⚠️.

### Menus: `zeego` 3.x
- Native `UIMenu` via `react-native-ios-context-menu` + `@react-native-menu/menu` (peer deps; zeego 3.0.6 pins specific versions, so install the versions it lists).
- `zeego/context-menu` for long-press and `zeego/dropdown-menu` for "…" buttons. Supports SF Symbol icons, destructive items, submenus, and checkbox items. Needs a dev build.
- Alternatives: `@expo/ui` `ContextMenu`/`Menu` (inside a Host); expo-router `Link.Menu`/`Link.Preview` for link previews (newer SDKs ⚠️).

### Keyboard: `react-native-keyboard-controller` 1.24
- `KeyboardProvider` at the root, then:
  - `KeyboardAwareScrollView` for forms.
  - `KeyboardStickyView` for composer or prompt bars.
  - `KeyboardToolbar` for prev/next/done.
  - `KeyboardChatScrollView` for chat-style lists.
  - `KeyboardExtender` / `OverKeyboardView` for custom UI attached to the keyboard.
  - Hooks such as `useReanimatedKeyboardAnimation` for frame-synced animations.
- Prefer it over RN `KeyboardAvoidingView`.

### Animation: Reanimated 4.x
- **New Architecture only.** Requires `react-native-worklets` (0.14.x for Reanimated 4.8) and supports RN 0.87–0.89 at 4.8; check the compatibility table for your RN version.
- Adds **CSS-style animations and transitions** (`animationName` keyframes, `transitionProperty`/`transitionDuration` in styles), which suit simple state transitions. Worklets with `useSharedValue`/`withSpring` remain the tool for gestures and interactive motion.
- **Accessibility:** `ReduceMotion.System` (default on layout animations and configurable per animation), `useReducedMotion()`, `<ReducedMotionConfig mode={ReduceMotion.System} />` app-wide.

### Symbols: `expo-symbols`
- `SymbolView` props: `name`, `type` (monochrome/hierarchical/palette/multicolor), `weight`, `size`, `tintColor`, `colors`, `fallback`, and `animationSpec` (`{ effect: { type: 'bounce' | 'pulse' | 'scale' }, repeating, repeatCount, speed, variableAnimationSpec }`).
- Android/web use Material Symbols. In widgets and `@expo/ui`, use `Image systemName`.

### Quick "which one?" table
| Need | First choice | Also fine |
|---|---|---|
| Settings / forms | `@expo/ui` `Form` | RN + `PlatformColor` grouped rows |
| Segmented / menu picker | `@expo/ui` `Picker` | `@react-native-segmented-control/segmented-control` 2.8 |
| Date/time | `@expo/ui` `DatePicker` | `@react-native-community/datetimepicker` 9.x |
| Route sheet | expo-router `formSheet` + `sheetAllowedDetents` | — |
| Local sheet | `@expo/ui` `BottomSheet` | `@gorhom/bottom-sheet` 5.x (JS-based) |
| Long-press menu on RN view | `zeego/context-menu` | `@expo/ui` `ContextMenu` |
| Feed / grid | FlashList v2 | Legend List 3 |
| Chat / prompt history | Legend List (`maintainScrollAtEnd`) | FlashList v2 |
| Material / glass | `expo-glass-effect` (iOS 26) → `expo-blur` fallback | `@expo/ui` `glassEffect` |
| Tabs | expo-router native tabs | JS tabs only for custom designs |
| Keyboard | `react-native-keyboard-controller` | — |
| Motion | Reanimated 4 (CSS API for simple, worklets for gestures) | RN `Animated` with the native driver |

---

# Book 1: Accessibility (RN)

## Mindset
- Accessibility covers vision, hearing, motor, and literacy needs. It's both a moral obligation and a competitive edge.
- **Test on a real iPhone with VoiceOver** and Screen Curtain (3-finger triple-tap), with Voice Control, and at the largest text size. The simulator's Accessibility Inspector is a complement, not a substitute.
- RN core components map to UIKit accessibility, but **every `Pressable`/`View` you style into a "button" starts inaccessible** until you add role and label. Custom UI means you own its accessibility.

## Core props (map to UIAccessibility)
| iOS concept | RN prop |
|---|---|
| isAccessibilityElement | `accessible` (true by default on Touchable*/Pressable; groups children) |
| label | `accessibilityLabel` (short, localized, no type words) |
| hint | `accessibilityHint` ("Starts the workout") |
| traits | `accessibilityRole` (`button`, `header`, `link`, `image`, `adjustable`, `search`, `switch`, `tab`, `tablist`, `summary`, `none`…) |
| state | `accessibilityState={{ selected, disabled, checked, busy, expanded }}` |
| value | `accessibilityValue={{ min, max, now }}` or `{{ text: '3 of 5 stars' }}` |
| hidden | `accessibilityElementsHidden` (iOS) / `importantForAccessibility="no-hide-descendants"` (Android); `aria-hidden` also works |
| modal | `accessibilityViewIsModal` (iOS) on custom modal containers |
| escape | `onAccessibilityEscape` (2-finger Z) for custom sheets and popovers |
| magic tap | `onMagicTap` (2-finger double-tap): play/pause, start/stop workout |
| actions | `accessibilityActions` + `onAccessibilityAction` |
| input labels | `accessibilityLanguage` for foreign phrases. Voice Control uses the label (RN has no direct `accessibilityUserInputLabels` prop ⚠️), so keep labels short and speakable. |
- RN also accepts **ARIA-style props** (`role`, `aria-label`, `aria-selected`, `aria-hidden`…), which map onto the same native properties. Pick one style per codebase.

```tsx
// Flatten a row into one element; re-expose its inner button as an action
<Pressable
  accessible
  accessibilityRole="button"
  accessibilityLabel={`${w.name}, ${w.duration} minutes, ${w.level}`}
  accessibilityHint="Opens workout details"
  accessibilityState={{ selected: w.isFavorite }}
  accessibilityActions={[{ name: 'favorite', label: w.isFavorite ? 'Unfavorite' : 'Favorite' }]}
  onAccessibilityAction={(e) => e.nativeEvent.actionName === 'favorite' && toggleFav(w.id)}
  onPress={() => router.push(`/workout/${w.id}`)}
>
  <Image source={w.thumb} accessibilityIgnoresInvertColors /> {/* decorative: wrapper is the element */}
  <Text>{w.name}</Text>
  <FavoriteButton id={w.id} /> {/* still tappable visually; VO uses the action */}
</Pressable>
```
- **Icon-only buttons** (a `SymbolView` inside a `Pressable`) **always** need `accessibilityLabel` and `accessibilityRole="button"`.
- **Headers:** give section titles `accessibilityRole="header"` so the VoiceOver Headings rotor works.
- **Adjustable controls** (custom sliders, steppers): use `accessibilityRole="adjustable"` plus `accessibilityActions={[{name:'increment'},{name:'decrement'}]}` and `accessibilityValue`.
- **Gesture-only UI** (swipe cards, slide-to-finish built with RNGH) needs `accessibilityActions` (`activate` or custom actions) and, when VoiceOver is on, visible buttons.
- **Ordering:** RN follows view order. Restructure the JSX, group with `accessible` containers, or use `experimental_accessibilityOrder` (RN 0.8x, experimental ⚠️). Hide decorative views.
- **Large Content Viewer** (long-press on tab-bar-like icons at accessibility sizes): `accessibilityShowsLargeContentViewer` + `accessibilityLargeContentTitle`. Use it on custom tab bars and toolbars whose labels can't grow.

## Announcements & focus
- **Announce status:** `AccessibilityInfo.announceForAccessibility('Workout saved')`. For queued announcements, use `announceForAccessibilityWithOptions(msg, { queue: true })`.
- `accessibilityLiveRegion` is **Android only**. On iOS, use announcements.
- **Move focus** after a screen change or error:
```tsx
const ref = useRef<View>(null);
useEffect(() => { const tag = findNodeHandle(ref.current); tag && AccessibilityInfo.setAccessibilityFocus(tag); }, [error]);
```
  - Use this sparingly.
  - expo-router's native stack already moves focus to the new screen's header.
- **Sheets and modals:**
  - Native `formSheet`/`modal` presentations get escape and modality for free.
  - Custom overlays need `accessibilityViewIsModal`, `onAccessibilityEscape`, and a visible close button.

## Dynamic Type (non-negotiable)
- RN `Text` scales with the iOS text-size setting **by default** (`allowFontScaling` defaults to true). Don't turn it off globally.
- Rules:
  - All text scales.
  - The layout adapts.
  - Nothing truncates. Avoid fixed heights; prefer `minHeight` and wrap screens in a `ScrollView`.
- **Never cap scaling to something tiny.** If a layout truly can't cope, use `maxFontSizeMultiplier` per element (e.g. 1.6 on tab labels), but allow large sizes for body text.
- **Read the scale for layout decisions:**
```tsx
const { fontScale } = useWindowDimensions(); // updates live when the user changes text size
const isAXSize = fontScale >= 1.35;            // ≈ accessibility sizes start around here; tune per design
return (
  <View style={{ flexDirection: isAXSize ? 'column' : 'row', gap: 8 }}>
    <SymbolView name="flame.fill" size={20 * Math.min(fontScale, 2)} />
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);
```
- `PixelRatio.getFontScale()` gives a one-off read. `useWindowDimensions().fontScale` re-renders on change, so prefer it.
- **Scale non-text metrics** (icon sizes, row heights, radii) by `fontScale`, clamped.
- **iOS text styles (body, headline…):** RN has no `UIFontTextStyle` API. Define a type scale whose base sizes match Apple's (body 17, headline 17 semibold, subheadline 15, footnote 13, caption 12, title3 20, title2 22, title 28, largeTitle 34) and let RN scale it. RN scales linearly, while iOS scales each style non-linearly; verify at the extremes.
- **Custom fonts** (`expo-font`) also scale with `allowFontScaling`. Prefer the system font (SF), and use custom fonts mainly for titles.
- **Test:**
  - Settings ▸ Accessibility ▸ Larger Text at max.
  - Simulator: Xcode ▸ Environment Overrides / Accessibility Inspector ▸ Settings.
  - Smallest device at the largest size, and the largest device at the smallest size.

## Adaptive settings (react live)
| iOS setting | RN API | Response |
|---|---|---|
| Reduce Motion | `AccessibilityInfo.isReduceMotionEnabled()` + `'reduceMotionChanged'`; Reanimated `useReducedMotion()` / `ReduceMotion.System` on animations | Fade instead of sliding and scaling; skip parallax and confetti |
| Reduce Transparency | `isReduceTransparencyEnabled()` + `'reduceTransparencyChanged'` (iOS) | Swap `BlurView`/`GlassView` for opaque `PlatformColor('secondarySystemBackground')` |
| Bold Text | `isBoldTextEnabled()` + `'boldTextChanged'` (iOS) | Thicker custom strokes; custom fonts may need a bolder weight |
| Grayscale | `isGrayscaleEnabled()` (iOS) | Never rely on color alone anyway |
| Invert Colors | `isInvertColorsEnabled()`; `accessibilityIgnoresInvertColors` on photos and video | Keep media un-inverted |
| VoiceOver | `isScreenReaderEnabled()` + `'screenReaderChanged'` | Show explicit buttons for gesture UI; keep search visible |
| Increase Contrast | `isDarkerSystemColorsEnabled()` + `'darkerSystemColorsChanged'` (iOS) | Use high-contrast colors; `PlatformColor` and `DynamicColorIOS` `highContrast*` variants adapt automatically |
| Differentiate Without Color | ⚠️ no RN API | Ship icons and shapes alongside color by default |
| Prefer cross-fade transitions | `prefersCrossFadeTransitions()` (iOS 14+) | Use fade navigation animations |

```tsx
export function useA11yPrefs() {
  const [p, set] = useState({ reduceMotion: false, reduceTransparency: false, screenReader: false, bold: false });
  useEffect(() => {
    const read = async () => set({
      reduceMotion: await AccessibilityInfo.isReduceMotionEnabled(),
      reduceTransparency: await AccessibilityInfo.isReduceTransparencyEnabled(),
      screenReader: await AccessibilityInfo.isScreenReaderEnabled(),
      bold: await AccessibilityInfo.isBoldTextEnabled(),
    });
    read();
    const subs = ['reduceMotionChanged','reduceTransparencyChanged','screenReaderChanged','boldTextChanged']
      .map((e) => AccessibilityInfo.addEventListener(e as any, read));
    return () => subs.forEach((s) => s.remove());
  }, []);
  return p;
}
```
- Put these in context or a store so every screen reacts without prop-drilling.

## Charts, custom drawing, Skia/SVG
- A `react-native-svg` or Skia canvas is one opaque blob to VoiceOver. Either:
  - wrap it with an `accessibilityLabel` summary ("Weekly volume, up 12%"), or
  - overlay invisible `accessible` views per data point, plus a data-table alternative.

## Tools
- **Accessibility Inspector** (Xcode ▸ Open Developer Tool) against the Simulator: Audit for missing labels, contrast, clipped text, and Dynamic Type.
- **VoiceOver on device** with Screen Curtain, running real tasks from a cold launch ("start today's workout", "generate a headshot").
- **Voice Control** "Show names" for a fast label audit.
- **Accessibility Shortcut** (triple-click the side button) and Control Center Text Size.
- Tests: `@testing-library/react-native` `getByRole('button', { name: 'Start workout' })`. If tests can't find it by role and name, VoiceOver can't either.

---

# Book 2: Design (RN)

## Before Figma
1. **Mission statement**, one sentence: "*{App} is a {what} built for {value}*". Judge every feature against it.
2. **Audience**: narrow it down, and preselect defaults for novices.
3. **Smallest version**: 1 major feature, a few supporting ones, and 1 polish detail. People delete ugly, slow, or **web-feeling** apps but forgive missing features. In RN, "web-feeling" is the #1 risk: JS tabs, fake headers, custom alerts, Android-style ripples.
4. Sketch flows from the splash screen. Defer sign-up, and monetize after proving value.
5. Keep a small **design system in code** (`theme.ts`: type scale, spacing, radii, semantic colors). Design empty, error, loading, long-text, RTL, and dark states, not just the golden path.

## Voice & tone
- Stay consistent across copy, color, radii, motion, and the website. Never mix a jokey error message into a serious screen.

## Navigation: use native primitives
- **expo-router native stack** (`Stack`, backed by react-native-screens UINavigationController) gives you the real push animation, swipe-back, long-press back menu, large titles, and RTL. **Don't use a JS stack or a hand-rolled header.**
- **Native tabs**:
  - SDK 58: `import { NativeTabs } from 'expo-router/native-tabs'`.
  - SDK 54–57: `expo-router/unstable-native-tabs` ⚠️.
  - They give you a real UITabBar, Liquid Glass on iOS 26, and SF Symbol icons.
```tsx
// app/(tabs)/_layout.tsx (SDK 58)
import { NativeTabs } from 'expo-router/native-tabs';
export default function Tabs() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index"><NativeTabs.Trigger.Icon sf="figure.run" /><NativeTabs.Trigger.Label>Workouts</NativeTabs.Trigger.Label></NativeTabs.Trigger>
      <NativeTabs.Trigger name="progress"><NativeTabs.Trigger.Icon sf="chart.bar.fill" /><NativeTabs.Trigger.Label>Progress</NativeTabs.Trigger.Label></NativeTabs.Trigger>
    </NativeTabs>
  );
}
```
- **Tab bar rules:**
  - Modes, not actions. Always icon + label.
  - ≤5 tabs.
  - Never add or remove tabs dynamically; show the unavailable state inside the screen instead.
  - Badges sparingly. Don't combine a tab bar with a bottom toolbar.
- **Large titles** collapse on scroll:
```tsx
<Stack.Screen options={{ title: 'Workouts', headerLargeTitleEnabled: true /* older: headerLargeTitle */ }} />
<ScrollView contentInsetAdjustmentBehavior="automatic">…</ScrollView>  // required for collapse + search bar
```
  - The scroll view must be the **first child** of the screen for the title to collapse.
- **Native search bar:** `headerSearchBarOptions: { placeholder: 'Search workouts', onChangeText, hideWhenScrolling: false }`.
- **Header items:**
  - Back button on the leading side.
  - Trailing items are contextual actions, ≤3, using SF Symbols. Don't mix text and glyph items.
  - Modals get Cancel (leading) and Done (trailing).
- **iPad** (if you ship it): use a split layout in regular width, deciding with `useWindowDimensions().width`, **not** `Platform.isPad`, because Slide Over and Stage Manager can be narrow. Fitsana is iPhone-only, but iPad compatibility mode still runs it, so test that it doesn't break.

## Modality & sheets
- Use a modal only for a **focused task that differs from the current context**. Prefer inline editing.
- **Native sheets** via expo-router screen options:
```tsx
<Stack.Screen name="filters" options={{
  presentation: 'formSheet',
  sheetAllowedDetents: [0.5, 1.0],     // or 'fitToContents'
  sheetGrabberVisible: true,
  sheetCornerRadius: 24,
  sheetLargestUndimmedDetentIndex: 0,  // keep content behind interactive at the half detent
}} />
```
  - The docs' platform column for these props has been inconsistent ⚠️; verify on iOS for your SDK.
  - `presentation: 'modal'` gives a page sheet with swipe-to-dismiss. `'fullScreenModal'` needs an explicit close button.
- Avoid JS bottom-sheet libraries for simple cases. Native sheets get accessibility, the keyboard, and gestures right.

## Feedback
- Confirm high-impact actions (toast or banner plus haptic).
- Show quiet status ("Synced just now").
- Make actions reversible (undo toast, Recently Deleted).
- Use tactile feedback (`expo-haptics`) for outcomes.
- Don't over-confirm trivial actions.

## Color, dark mode, materials
- **Use iOS semantic colors via `PlatformColor`**. They adapt to light/dark, elevated surfaces, and Increase Contrast automatically:
```tsx
import { PlatformColor, DynamicColorIOS } from 'react-native';
const c = {
  label: PlatformColor('label'), secondaryLabel: PlatformColor('secondaryLabel'),
  bg: PlatformColor('systemBackground'), groupedBg: PlatformColor('systemGroupedBackground'),
  card: PlatformColor('secondarySystemGroupedBackground'), separator: PlatformColor('separator'),
  tint: DynamicColorIOS({ light: '#FF3B6B', dark: '#FF6B8E', highContrastLight: '#C8003A', highContrastDark: '#FF9AB0' }),
};
```
- `useColorScheme()` handles logic like swapping illustrations. Set `"userInterfaceStyle": "automatic"` in app.json; honor the system setting and treat an in-app override as optional.
- Use the **brand color as the tint** for tappable elements. Keep few colors. Get typography colors right first.
- Contrast: 4.5:1 minimum, 7:1 for small text. Never rely on color alone.
- Materials:
  - `expo-blur` `<BlurView tint="systemChromeMaterial" intensity={…}>`.
  - `expo-glass-effect` `<GlassView>` for Liquid Glass on iOS 26+, falling back to a View. Check `isLiquidGlassAvailable()`.
  - Swap to opaque colors when Reduce Transparency is on.

## Copy
- Human language; never show raw errors ("Network request failed", "TypeError…").
- Buttons are verbs.
- Use `Intl`/formatters for dates, numbers, currency, and **plurals** (`Intl.PluralRules`, or i18next plural keys). Never "1 workouts".
- Use relative dates (`Intl.RelativeTimeFormat`).

## Playfulness, gestures, devices
- Playfulness:
  - Springs via Reanimated `withSpring`.
  - Scale-on-press (`Pressable` + Reanimated).
  - Holiday touches.
  - Alternate icons (`expo-quick-actions/icon` or `expo-alternate-app-icons`).
  - All playfulness must be non-critical and respect Reduce Motion.
- Gestures (RNGH):
  - Never gesture-only for core actions.
  - Avoid the left edge, which is reserved for the native swipe-back.
  - Keep standard meanings. Use `Gesture.Simultaneous`/`requireExternalGestureToFail` so you don't break ScrollView or swipe-back.
- Safe areas: `react-native-safe-area-context` (`SafeAreaView`/`useSafeAreaInsets`), or `contentInsetAdjustmentBehavior="automatic"` on scroll views. Don't hide the status bar except for immersive video (`expo-status-bar` `hidden`).
- **Stock-native first:**
  - `Alert.alert` / `ActionSheetIOS` (or zeego menus) over custom modals.
  - `Switch`, `@react-native-community/datetimepicker`, and `@expo/ui/swift-ui` controls (Picker, Toggle, Slider… ⚠️ check maturity) over JS replicas.

## Keep or cut
- Benchmark against the mission.
- Security and privacy fixes always ship.
- 1–2 hook features per release.
- Don't ship a half-finished design.

---

# Book 3: User Experience (RN)

> UX is how the app *feels*. In RN the paper cuts are usually jank, a flash of empty content at launch, keyboard overlap, and non-native controls.

## Onboarding
- Show just enough, keep it quick (seconds), and make it happy.
- Patterns:
  - Rule of three: 3 value props plus 1 call to action.
  - Show, don't tell: a sample workout or a demo photo set.
  - A skippable interactive tour.
- Always skippable, and re-openable from Settings.
- Gate on a persisted flag, read **synchronously** to avoid a flash: `react-native-mmkv`, `expo-sqlite/kv-store`, or `expo-secure-store` only for secrets. Then `<Redirect href="/onboarding" />` in the root layout.
- **No mandatory sign-up before value.** Sign in with Apple via `expo-apple-authentication` when you need an account.
- Don't block on downloads. Stream video (`expo-video`) or prefetch in the background.
- Test onboarding at the largest text size, on a small phone, and in landscape if supported.

## Launch time (target ≈400 ms to first interactive frame on device, Release build)
- **Hermes** is the default; keep it. Bytecode precompilation is a large win, and the new architecture is now standard.
- **Splash screen:**
```tsx
import * as SplashScreen from 'expo-splash-screen';
SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ fade: true, duration: 200 });
export default function RootLayout() {
  const ready = useBootstrap();            // fonts + cached session ONLY
  useEffect(() => { if (ready) SplashScreen.hideAsync(); }, [ready]);
  if (!ready) return null;
  return <Stack />;
}
```
- **Keep boot JS small:**
  - Don't import heavy SDKs (analytics, AI clients, big i18n bundles, date libs) at module top level. Lazy-`require` them or init after first render with `InteractionManager.runAfterInteractions` / `requestIdleCallback`.
  - Avoid large JSON imports.
  - Keep top-level side effects out of route files; expo-router evaluates layouts eagerly.
- **Fonts:** embed them at build time with the `expo-font` config plugin instead of `useFonts` at runtime, so there's no wait.
- **Render cached data immediately** (persisted react-query/MMKV/SQLite cache), then refresh.
- **`expo-updates`:**
  - The default `checkAutomatically: ON_LOAD` with `fallbackToCacheTimeout: 0` never blocks launch.
  - Apply downloaded updates on the next cold start, or prompt the user. Never block launch waiting for the network.
- **Measure:**
  - Xcode Instruments ▸ App Launch on a device with the Release build.
  - Hermes sampling profiler / React Native DevTools profiler for JS.
  - `expo-insights` / EAS Insights for field data. A Release build is the only valid measurement; dev mode is 5–10× slower.

## Scrolling & performance
- Budget: 16.67 ms per frame at 60 Hz, 8.33 ms at 120 Hz. **Both the JS thread and the UI thread** must hit it. Watch the Perf Monitor (dev menu) for JS FPS and UI FPS.
- **Lists:** use `@shopify/flash-list` v2 for feeds and grids, `@legendapp/list` for chat or bidirectional lists, or a tuned `FlatList` for short lists. See the decision guide.
  - Stable `keyExtractor`.
  - `React.memo` row components with primitive props.
  - No inline heavy closures. Avoid `key` changes.
  - `getItemType` for mixed rows.
  - Don't nest vertical lists inside a ScrollView.
  - `FlatList` only: `getItemLayout` when the height is fixed, plus `windowSize`, `maxToRenderPerBatch`, and `removeClippedSubviews` tuning.
- **Images:** use `expo-image`, not RN `Image`:
```tsx
<Image
  source={{ uri: photo.url, cacheKey: photo.id }}
  placeholder={{ blurhash: photo.blurhash }}     // or thumbhash
  contentFit="cover" transition={150}
  recyclingKey={photo.id}                         // REQUIRED in recycled lists (FlashList) to avoid flashing old images
  allowDownscaling                                // default true: decodes at display size
  priority="normal" cachePolicy="memory-disk"
  style={{ width: 120, height: 160 }}             // always give explicit size
  accessibilityLabel={photo.alt}
/>
```
  - **Image memory is pixels, not file size:** width × height × 4 bytes, so a 4000×5000 AI output is about 80 MB decoded.
  - **Serve thumbnails** from your CDN/backend at display size × screen scale; don't load full-size outputs into grids.
  - Use `Image.prefetch(urls)` for the next screen.
  - In share extensions, resize before uploading (`expo-image-manipulator`).
- **Animations:** use Reanimated worklets on the UI thread, never `setState` per frame. `useNativeDriver: true` if you use RN `Animated`.
- **Gestures:** RNGH `Gesture.Pan()` with Reanimated shared values. Avoid JS-thread `PanResponder`.
- **Avoid JS-thread spikes** during transitions: `InteractionManager.runAfterInteractions`, `startTransition`.
- **Memory:** run Xcode ▸ Debug Memory Graph / Instruments Allocations on the Release build; leaks often come from un-removed listeners.
- **Big text:** paginate or chunk; don't render a huge `Text`.

## Quick Look
- There's no maintained Expo module ⚠️. Options:
  - Images: an `expo-image` viewer with pinch-zoom (RNGH + Reanimated). For simple needs, use a `ScrollView` with `maximumZoomScale` (iOS).
  - Documents (PDF): `react-native-pdf` (3rd-party, unverified here), or `expo-sharing`/`Share` to hand off.
  - Best fidelity: write a **tiny Expo Module** (Swift) that presents `QLPreviewController` (see *Native escape hatches*).

## In-App Purchase & subscriptions
- **RevenueCat** (`react-native-purchases` + `react-native-purchases-ui` for native paywalls/Customer Center) is the fastest path for an indie: receipts, entitlements, intro-offer eligibility, offer codes, analytics. The alternative is `react-native-iap` (StoreKit 2 via Nitro modules).
- UX rules from the book:
  - **Sell, don't just show a price.** Tell a value story with visuals, and give a clear free vs. Pro comparison.
  - **Time to paywall:** never at first launch before value. Good moments:
    - Locked features with a PRO badge.
    - Settings, and What's New.
    - The end of onboarding, after a "wow" moment such as the first generated photo or the first finished workout.
    - Action thresholds.
  - Prefer a subtle "Explore Pro" banner over surprise modals.
  - Trial timeline: Today → reminder (schedule a local notification via `expo-notifications` 2 days before) → charge date. **Never hide the close button.**
  - **Copy must match eligibility.** Don't show "7 days free" if the trial was already used. Check `checkTrialOrIntroductoryPriceEligibility` (RevenueCat) or StoreKit intro eligibility.
  - Show the current plan and renewal date. Link to Manage Subscriptions (`Purchases.showManageSubscriptions()` or `Linking.openURL('https://apps.apple.com/account/subscriptions')`). Support refund requests (RevenueCat `beginRefundRequestForActiveEntitlement()`, `presentCodeRedemptionSheet()`) and offer-code redemption.
  - Test with a StoreKit Configuration file in Xcode, plus sandbox and TestFlight.
- **Review prompts:**
  - `expo-store-review`: `if (await StoreReview.hasAction()) StoreReview.requestReview()`.
  - Only after a success moment (a finished workout, saving a photo), never on launch or after errors. iOS rate-limits to 3 prompts per year.

## Search
- Use the native header search via `headerSearchBarOptions` on a native stack screen. Its `placement` options include `integrated` (iOS 26). Set `hideWhenScrolling: false` when search is primary.
- Show a specific placeholder, recent and suggested searches on focus, a spinner while fetching, and a designed **no-results** state with a hint or CTA.
- Filters go in a zeego dropdown menu (≤5 options) or a sheet.

## Loading, empty & error states
- **Truthful:** use a determinate progress bar for long jobs (AI generation, uploads, video downloads) and chunk the work ("Generating 3 of 8 photos"). After about 5 s, update the copy ("Still working… this can take up to a minute").
- Use a spinner (`ActivityIndicator`) for short, unclear waits.
- `RefreshControl` only refreshes existing data.
- Be careful with skeletons.
- **The best loading state is none:**
  - Cache with react-query + persistence.
  - Prefetch.
  - Refresh in the background (`expo-background-task`, OS-scheduled, best-effort).
- Animate list changes. Reanimated layout animations (`entering={FadeIn}`, `itemLayoutAnimation`) respect Reduce Motion via `ReduceMotion.System`.
- **Empty/error views:** explanation plus an action button ("Retry", "Start your first workout"). Never a blank screen.

## State restoration & deep-link architecture
- Restore the **task**: last tab, the open workout, a draft. Persist it lightly (MMKV) and restore on launch via the initial route or `router.replace`.
- **One central router:**
  - expo-router turns every screen into a URL, so notifications, widgets, Quick Actions, App Intents, Spotlight, and universal links all call `router.push('/workout/42')`.
  - Validate params with zod.
  - Use `+native-intent.tsx` to rewrite incoming native URLs.

## Transitions
- Prefer native stack animations: `animation: 'default' | 'fade' | 'slide_from_bottom'`, plus `fade` when Reduce Motion or Prefers Cross-Fade is on.
- iOS 18+ zoom transition: wrap the source in expo-router `<Link.AppleZoom>` (alpha, SDK 55+, iOS only ⚠️), with an optional `Link.AppleZoomTarget`. Reanimated shared element transitions are experimental ⚠️.
- Keep transitions about as long as stock ones, interruptible, and never blocking input.

## Localization & internationalization
- `expo-localization`: `getLocales()[0].languageTag`, `getCalendars()`, `useLocales()`. Use it with i18next/react-i18next (or Lingui/use-intl).
- Localize App Store and Info.plist strings with the `locales` field in app.json (permission strings, display name).
- Rules:
  - Text expands 30–40%, so use flexible layouts and no fixed widths.
  - Use `Intl.NumberFormat`/`DateTimeFormat`/`PluralRules`/`RelativeTimeFormat` (Hermes ships Intl) and locale-aware units (kg/lb, km/mi).
  - Watch for culture-specific colors and slang.
- **RTL:** use `start`/`end` styles (`marginStart`, `paddingEnd`), not left/right. `I18nManager.isRTL`; mirror directional icons. SF Symbols via `expo-symbols` handle this.
- Test with the scheme's App Language / Region and `-NSDoubleLocalizedStrings YES` (native strings only), plus a pseudo-locale in i18next.

## Micro-animations (Reanimated)
- Under 1 s and purposeful: **inform, reinforce, direct attention, delight**.
- Pass `reduceMotion: ReduceMotion.System` on `withSpring`/`withTiming`, or check `useReducedMotion()`.
- Don't animate everything. Most animations are too long.

## Haptics (`expo-haptics`)
| API | Use for |
|---|---|
| `Haptics.impactAsync(ImpactFeedbackStyle.Light/Medium/Heavy/Rigid/Soft)` | Snaps, drops, rep-counter ticks |
| `Haptics.notificationAsync(NotificationFeedbackType.Success/Warning/Error)` | Outcomes: set done, photo generated, export failed |
| `Haptics.selectionAsync()` | Picker, segmented, or slider steps |
- Use haptics for **outcomes**, not every tap. Wrap them in a `haptics.ts` helper that checks an in-app "Haptics" toggle.

## Undo / Redo
- RN has no `UndoManager` binding ⚠️. Implement a command stack in your store (Zustand/Redux). The minimum is an **undo toast** after destructive actions ("Workout deleted · Undo", ~5 s), plus soft-delete and a "Recently Deleted" view.
- After an undo, scroll to and highlight the restored item.
- Shake-to-undo is not wired automatically in RN. Don't promise it.

## Context & pull-down menus (native)
- Use **zeego**, which renders a real `UIMenu`:
```tsx
import * as ContextMenu from 'zeego/context-menu';
<ContextMenu.Root>
  <ContextMenu.Trigger><PhotoTile photo={p} /></ContextMenu.Trigger>
  <ContextMenu.Content>
    <ContextMenu.Item key="share" onSelect={() => share(p)}>
      <ContextMenu.ItemTitle>Share</ContextMenu.ItemTitle>
      <ContextMenu.ItemIcon ios={{ name: 'square.and.arrow.up' }} />
    </ContextMenu.Item>
    <ContextMenu.Item key="delete" destructive onSelect={() => remove(p)}>
      <ContextMenu.ItemTitle>Delete</ContextMenu.ItemTitle>
      <ContextMenu.ItemIcon ios={{ name: 'trash' }} />
    </ContextMenu.Item>
  </ContextMenu.Content>
</ContextMenu.Root>
```
  - `zeego/dropdown-menu` is for "…" buttons. expo-router `Link.Menu`/`Link.Preview` add link previews in newer SDKs ⚠️.
- Rules:
  - Menus hold shortcuts, never exclusive actions.
  - Be consistent across similar items.
  - ≤1 submenu level, ≤3 groups, destructive last.
  - Prefer a dropdown over pushing a whole options screen.

## Keyboard (software & hardware)
- **`react-native-keyboard-controller`** (wrap the app in `KeyboardProvider`; `KeyboardChatScrollView` for chat):
  - `KeyboardAwareScrollView` for forms.
  - `KeyboardStickyView` for chat or prompt bars (e.g. the AI prompt input).
  - `KeyboardToolbar` for Next/Done.
  - It beats `KeyboardAvoidingView` in correctness.
- `TextInput` hygiene:
  - `textContentType` (`emailAddress`, `newPassword`, `oneTimeCode`, `username`) and `autoComplete` enable AutoFill and the right keyboard.
  - `keyboardType`, `returnKeyType`, `enablesReturnKeyAutomatically`.
  - `submitBehavior`/`blurOnSubmit`.
  - `keyboardDismissMode="interactive"` on scroll views.
- **Hardware keyboard / iPad:**
  - RN has limited support for key commands ⚠️. Ensure Tab/Return work in forms.
  - For ⌘ shortcuts, use a small native module (`UIKeyCommand`/`UIMenuBuilder`) or a community package. Verify one exists before relying on it.
- **Pointer (iPad):** RN 0.7x+ has basic hover via `Pressable` `onHoverIn`/`onHoverOut`. Native pointer effects need a native module ⚠️.

## Text that works
- Accessibility over aesthetics. Wrap, don't clip: avoid `numberOfLines` on important text, and when you must, set `ellipsizeMode` and let the row grow.
- Hierarchy comes from size, weight, and `PlatformColor` label levels.
- `Text` `selectable` for codes and IDs. `adjustsFontSizeToFit` + `minimumFontScale` only as a last resort.

## SF Symbols (`expo-symbols`)
```tsx
import { SymbolView } from 'expo-symbols';
<SymbolView name="figure.strengthtraining.traditional" type="hierarchical" tintColor={PlatformColor('systemPink')}
  size={24 * Math.min(fontScale, 2)} weight="semibold" fallback={<FallbackIcon />}
  animationSpec={{ effect: { type: 'bounce' }, repeating: false }} accessibilityLabel="Strength" />
```
- Rendering types: `monochrome`, `hierarchical`, `palette` (`colors={[a, b]}`), `multicolor`.
- Use `.fill` variants in tab bars.
- Scale size with `fontScale` so symbols follow Dynamic Type. Always provide a label when the symbol is the only content.
- Some symbols are restricted to Apple features; check the SF Symbols app.

## Data in / out
- People own their data: offer export (CSV/JSON/PDF) from Settings.
- Write the file with `expo-file-system`, then share it with `expo-sharing` `shareAsync(fileUri, { UTI, mimeType })`. Generate PDFs with `expo-print` `printToFileAsync`.
- Text and URLs: RN `Share.share({ message, url })`. Never build a fake share sheet.
- Photos:
  - `expo-image-picker` uses PHPicker, so the user doesn't grant library access.
  - Saving uses `expo-media-library` (`saveToLibraryAsync`, add-only permission).
- Clipboard: read only on user action (`expo-clipboard`); iOS shows a paste banner.

## Controller chrome
- `expo-status-bar` `<StatusBar style="auto" />`. Hide it only for immersive video.
- `expo-keep-awake` during active workouts and video playback.
- `expo-screen-orientation` to allow landscape for video.

## App website
- Treat the website as the front door, in the same voice as the app. Keep a press kit.
- **Universal links:**
  - `ios.associatedDomains: ["applinks:fitsana.app", "webcredentials:fitsana.app"]` in app.json.
  - Host `/.well-known/apple-app-site-association`.
  - expo-router maps paths to screens automatically.
- Add Open Graph tags and a Smart App Banner (`<meta name="apple-itunes-app" content="app-id=…">`).

---

# Book 4: iOS APIs & Frameworks (Expo)

> Platform features are the secret sauce, and **Expo can reach all of them**. Pure-JS modules cover a lot. For the rest you add a native target or module through **config plugins + prebuild (CNG)** and keep the Swift small.

## Native escape hatches (read first)
| Tool | Use for |
|---|---|
| **Config plugins** (`app.config.ts` `plugins`, `expo-build-properties`) | Info.plist keys, entitlements, capabilities, App Groups. Never hand-edit `ios/` when using CNG. |
| **`expo-widgets`** (first-party) | Home and Lock Screen widgets **and Live Activities written in TSX** with `@expo/ui/swift-ui` components and a `'widget'` directive. No Swift needed. ⚠️ newer; check your SDK's docs. |
| **`@bacons/apple-targets`** (`npx create-target widget`, `clip`, `share`, `action`, `intent`, `notification-service`, `safari`, …) | Full **Swift/SwiftUI targets** in `/targets/<name>/` (with `expo-target.config.js`), linked into Xcode at prebuild. Use it when you need full WidgetKit, App Clips, or extensions. |
| **Expo Modules API** (`npx create-expo-module --local`) | A small Swift module in `modules/` exposing native APIs to JS (Quick Look, Spotlight, UIKeyCommand, thermal state…). Newer SDKs also support inline modules (`experiments.inlineModules`) ⚠️. |
| **`expo-app-intents`** (first-party, **alpha**) | App Intents, Siri, Shortcuts, Spotlight actions, Apple Intelligence. Intents are declared in **Swift** under `app-intents/`, and invocations are delivered to JS. |
| **App Groups** | Share data between the app and its targets: `ios.entitlements['com.apple.security.application-groups']`. Read and write shared `UserDefaults(suiteName:)` / files. |
- Workflow:
  - `npx expo prebuild -p ios --clean`.
  - `xed ios` to edit targets inside the `expo:targets` group.
  - Build with EAS. Each target needs its own bundle ID and provisioning, which EAS handles via credentials.

## App Clips
- One focused task, transient and small, with an upsell to the full app.
- Make it with `npx create-target clip` (`@bacons/apple-targets`). Clips can host RN, but **binary size limits are tight** (iOS 17+: up to 100 MB for digital-only invocations; check the current limit) ⚠️. A pure SwiftUI clip is often more practical.
- Needs an associated domain `appclips:` and AASA. Test with the `_XCAppClipURL` env var or Developer ▸ Local Experiences.

## AirPrint
- `expo-print`: `printAsync({ html })` or `printToFileAsync({ html })` → PDF → `shareAsync`. Fine for workout plans and receipts.

## AirDrop & sharing custom data
- Text and URLs: `Share.share({ url, message })`, with AirDrop included automatically.
- Files: `expo-sharing.shareAsync(uri, { UTI: 'public.json' })`.
- **Receiving** a custom file type:
  - Declare `CFBundleDocumentTypes` / `UTExportedTypeDeclarations` and `LSSupportsOpeningDocumentsInPlace` via `ios.infoPlist`.
  - Handle the incoming `file://` URL with `Linking`/`+native-intent` and `expo-file-system`.

## Sync (CloudKit vs. your backend)
- CloudKit has **no first-party Expo module** ⚠️. Options:
  - Your own backend (Supabase, Convex, Firebase) with offline cache. The book's principles still apply: the server is the source of truth, resolve conflicts, and **sync ≠ backup** (still offer export).
  - iCloud key-value for tiny prefs: community packages or a small Expo module around `NSUbiquitousKeyValueStore` ⚠️.
  - CloudKit / CKSyncEngine: write a Swift Expo Module. Remember to deploy the schema to Production, persist the state serialization, and wipe local data on account change.
- Handle signed-out and account-switch states explicitly.

## Dark Mode
- `"userInterfaceStyle": "automatic"` in app.json.
- `PlatformColor` / `DynamicColorIOS` for colors; `useColorScheme()` for assets.
- Dark variants of illustrations. Test both modes and Increase Contrast.
- Navigation themes: pass `DarkTheme`/`DefaultTheme` from `@react-navigation/native` (re-exported by expo-router) in a `ThemeProvider`.

## Drag & Drop
- In-app reorder: `react-native-reorderable-list` / `react-native-draggable-flatlist` (3rd-party, unverified versions ⚠️), or RNGH + Reanimated.
- Cross-app drag (iPad) needs a native module ⚠️. After a move, show "Moved — Undo".

## Low Power & thermal
- `expo-battery`: `useLowPowerMode()` / `isLowPowerModeEnabledAsync()`.
- When it's on, skip heavy animations and blur, pause background prefetch and sync, and lower video quality.
- `ProcessInfo.thermalState` needs a tiny Swift module ⚠️. Throttle on-device ML and image processing when the phone is hot.

## Live Photos
- `expo-live-photo` (iOS only): `<LivePhotoView source={asset} />` with `LivePhotoView.isAvailable()`. Pick with `expo-image-picker` (Live Photo assets).
- Show Live Photos as live, not stills: the badge plus a hint playback.

## Machine Learning
- On-device first (privacy, speed, offline). In RN:
  - `react-native-executorch`, `react-native-fast-tflite` (3rd-party ⚠️ unverified).
  - Or a Swift Expo Module around **Vision** (OCR, face/person segmentation, saliency), which is ideal for photo apps: free, fast, private.
- For server AI (Dreamshoot), still apply honest progress, cancellation, and privacy disclosure.
- Speech: `expo-speech-recognition` (community ⚠️) or a Swift module; it needs usage strings.

## Maps
- `expo-maps` (Apple Maps on iOS, SwiftUI-based) or `react-native-maps`. Use built-in POI styling. Never obscure the Apple Maps logo or legal link.

## Multiple windows (iPad)
- RN apps support Split View and Slide Over resizing. Multiple scenes/windows are limited in RN ⚠️.
- Make layouts width-driven (`useWindowDimensions`) and test narrow widths.

## Notifications (`expo-notifications`)
- Only for **timely, valuable** information. Ask at a relevant moment with a value pre-prompt, never at launch. Consider provisional authorization:
```tsx
await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: true, allowSound: true, allowProvisional: true } });
Notifications.setNotificationHandler({ handleNotification: async () => ({
  shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
// route taps through expo-router
useEffect(() => { const s = Notifications.addNotificationResponseReceivedListener(r => {
  const url = r.notification.request.content.data?.url; if (typeof url === 'string') router.push(url); });
  return () => s.remove(); }, []);
```
- Also handle the cold-start tap with `Notifications.getLastNotificationResponseAsync()` / `useLastNotificationResponse()`.
- Local schedules (workout reminders, trial-ending reminders): `scheduleNotificationAsync({ content, trigger: { type: 'daily', hour, minute } })`.
- Categories and actions: `setNotificationCategoryAsync`. Interruption level is set in the push payload (`interruption-level: time-sensitive` needs the entitlement).
- Test with `xcrun simctl push booted <bundleId> payload.json` (include `"Simulator Target Bundle"`), or by dragging a `.apns` file onto the simulator.
- **Live Activities** (a workout in progress, AI generation progress):
  - `expo-widgets` `createLiveActivity` (TSX), or a Swift ActivityKit target via `@bacons/apple-targets`.
  - `expo-live-activity` (SWM Labs ⚠️) is an alternative.
  - Push updates need `enablePushNotifications`/`frequentUpdates` in the expo-widgets plugin config.

## PencilKit
- No first-party module ⚠️. Use a Swift Expo Module wrapping `PKCanvasView` + `PKToolPicker`, or Skia for custom drawing (no Pencil-specific APIs such as hover or double-tap).

## Security & privacy
- Pillars: data minimization, on-device processing, transparency and control, security protections.
- **Secrets go in `expo-secure-store`** (Keychain), never AsyncStorage/MMKV plain text.
- Biometrics: `expo-local-authentication` `authenticateAsync()`, triggered by a user tap. Add `NSFaceIDUsageDescription`.
- **Blur sensitive screens in the app switcher**: listen to `AppState` `'inactive'` and render a privacy cover (`BlurView`). `expo-screen-capture` can prevent captures where appropriate.
- Write honest permission strings in app.json `ios.infoPlist` (`NSCameraUsageDescription`, `NSPhotoLibraryAddUsageDescription`…) or each module's config plugin options. Check status before **every** use (`useCameraPermissions`, `MediaLibrary.usePermissions`), and handle "Limited" photo access.
- ATT (`expo-tracking-transparency`) only if you actually track. Audit third-party SDKs and keep privacy labels and the **privacy manifest** accurate (`ios.privacyManifests` in app.json).
- `ITSAppUsesNonExemptEncryption: false` in `ios.infoPlist` (or `ios.config.usesNonExemptEncryption`) when true.
- Treat AI-photo uploads as sensitive: disclose retention, offer deletion, and don't train on user photos without consent.

## Safari / web content
- `expo-web-browser` `openBrowserAsync` (SFSafariViewController) for external pages such as Terms, help, and blog.
- OAuth: `openAuthSessionAsync` / `expo-auth-session` (ASWebAuthenticationSession).
- `react-native-webview` only for content you control. Never push a web view as a fake native screen.

## App Intents, Siri & Shortcuts [Swift]
- **Option A, `expo-app-intents`** (first-party, alpha ⚠️):
  - Declare intents in Swift under `app-intents/`.
  - `perform()` dispatches to JS: `await AppIntentDispatcher.shared.dispatch(name: "startWorkout", params: ["id": .string(id)])`.
  - Handle in JS with `useAppIntents`, removing each handled invocation (delivery is at-least-once, so handlers must be idempotent).
```swift
// app-intents/StartWorkoutIntent.swift
import AppIntents
internal import ExpoAppIntents
struct StartWorkoutIntent: AppIntent {
  static let title: LocalizedStringResource = "Start Workout"
  static let openAppWhenRun = true
  @Parameter(title: "Workout") var workout: String
  @MainActor func perform() async throws -> some IntentResult & ProvidesDialog {
    await AppIntentDispatcher.shared.dispatch(name: "startWorkout", params: ["name": .string(workout)])
    return .result(dialog: "Starting \(workout)")
  }
}
struct FitsanaShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(intent: StartWorkoutIntent(), phrases: ["Start a workout in \(.applicationName)"],
                shortTitle: "Start Workout", systemImageName: "figure.run")
  }
}
```
```tsx
AppIntents.useAppIntents(async (pending) => {
  for (const inv of pending) {
    if (inv.name === 'startWorkout') router.push(`/workout/start?name=${encodeURIComponent(String(inv.params.name))}`);
    await AppIntents.removePendingInvocationAsync(inv.id);
  }
});
```
- **Option B:** a Swift target or module you write yourself (via `@bacons/apple-targets` `intent`, or an Expo Module). The intent opens the app through a deep link (`OpenURLIntent`, iOS 18) or writes to the App Group.
- Best practices from the book:
  - Expose the top 1–3 actions.
  - Intents should be self-contained, quick, and runnable without opening the app where possible.
  - Up to 10 App Shortcuts, available at install.
  - Teach users with an in-app tip ("Say 'Start a workout in Fitsana'").

## Share & Action extensions [native target]
- **`expo-share-extension`** renders a React Native UI inside the share extension. Watch the **tight extension memory limit** (~120 MB on recent iOS ⚠️; the book cites far less on older iOS): keep the bundle lean and **downsample images** before upload.
- **`expo-share-intent`** forwards shared content into the main app instead (simpler; opens the app).
- **`@bacons/apple-targets` `share`/`action`** for a pure SwiftUI extension (lightest).
- In every case:
  - Set a **specific `NSExtensionActivationRule`** (e.g. `NSExtensionActivationSupportsImageWithMaxCount: 10`); `TRUEPREDICATE` is rejected.
  - Share data via the App Group.
  - One share extension per app. Teach users how to enable it.
  - For Dreamshoot, "Share photos → Dreamshoot" is a natural entry point.

## Spotlight [native]
- `expo-spotlight` / `react-native-spotlight-search` exist but are small, low-adoption packages ⚠️. Alternatively, write a ~50-line Swift Expo Module:
```swift
// modules/spotlight/ios/SpotlightModule.swift
import ExpoModulesCore; import CoreSpotlight; import UniformTypeIdentifiers
public class SpotlightModule: Module {
  public func definition() -> ModuleDefinition {
    Name("Spotlight")
    AsyncFunction("index") { (items: [[String: String]]) in
      let searchable = items.map { i -> CSSearchableItem in
        let a = CSSearchableItemAttributeSet(contentType: .content)
        a.displayName = i["title"]; a.contentDescription = i["subtitle"]   // displayName is REQUIRED
        return CSSearchableItem(uniqueIdentifier: i["id"], domainIdentifier: "workouts", attributeSet: a)
      }
      try await CSSearchableIndex.default().indexSearchableItems(searchable)
    }
    AsyncFunction("deleteAll") { try await CSSearchableIndex.default().deleteAllSearchableItems() }
  }
}
```
- Handle taps (`CSSearchableItemActionType` user activity) by routing to `/workout/{id}`. This needs AppDelegate subscriber wiring in the module ⚠️; or use `expo-app-intents` entities / IndexedEntity.
- Keep the index in sync: update on rename or delete, and **wipe it on sign-out**.

## Home Screen Quick Actions
- **`expo-quick-actions`**:
```tsx
import * as QuickActions from 'expo-quick-actions';
import { useQuickActionRouting } from 'expo-quick-actions/router';
useQuickActionRouting();          // routes items whose params.href is set
QuickActions.setItems([{ id: 'start', title: 'Start Workout', icon: 'symbol:figure.run', params: { href: '/workout/start' } },
                       { id: 'resume', title: 'Resume Last', subtitle: lastWorkout?.name, icon: 'symbol:arrow.clockwise', params: { href: `/workout/${lastWorkout?.id}` } }]);
```
- ≤4 items. Short, predictable titles. Handle the logged-out case.
- The same package provides dynamic app icons (`expo-quick-actions/icon`).

## VisionKit / scanning
- Barcodes and QR: `expo-camera` `CameraView` with `barcodeScannerSettings`. iOS 16+ can use `launchScanner` (DataScannerViewController) ⚠️; check the expo-camera docs.
- Live Text, OCR, and subject lifting need a Swift module (VisionKit `ImageAnalysisInteraction`, Vision `VNRecognizeTextRequest`). Subject lifting is a strong fit for AI-photo apps.

## WidgetKit
- **Path 1, `expo-widgets`** (TSX, no Swift):
```tsx
import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import { PlatformColor } from 'react-native';
const StreakWidget = (p: { streak: number; next: string }) => {
  'widget';   // runs in an isolated runtime: no hooks, no app state, no async
  return (
    <VStack modifiers={[containerBackground(PlatformColor('systemBackground'), 'widget')]}>
      <Text modifiers={[font({ weight: 'bold', size: 28 })]}>{p.streak}🔥</Text>
      <Text>Next: {p.next}</Text>
    </VStack>
  );
};
export default createWidget('StreakWidget', StreakWidget, { streak: 0, next: '—' });
// in app, after a workout:  StreakWidget.updateSnapshot({ streak: 12, next: 'Leg day' });
```
  - Configure `widgets[]` (name, displayName, `ios.supportedFamilies`) in the plugin.
  - Use `updateTimeline([...])` for scheduled entries.
  - Interactive `Button` `onPress` returns new props (iOS 17+).
  - Images must be written to `widgetsDirectory`.
- **Path 2, `@bacons/apple-targets`** with Swift/SwiftUI WidgetKit in `targets/widget/`, sharing data via the App Group (write JSON from RN with a small module, or a shared-defaults package ⚠️). Then call `WidgetCenter.shared.reloadTimelines(ofKind:)` from a native module.
- Book rules:
  - Start small: glanceable info, which families, interactive or not.
  - Respect the reload budget; reload selectively.
  - Every root needs `containerBackground`.
  - Handle signed-out and redacted states.
  - Teach users how to add the widget.

## URL schemes & universal links
- Set `"scheme": "fitsana"` in app.json. expo-router maps `fitsana://workout/42` and `https://fitsana.app/workout/42` (with associatedDomains) to `app/workout/[id].tsx`.
- **Treat every URL as hostile input:** validate params with zod, and never perform destructive actions (delete, purchase) from a link without confirmation.
- Use `+native-intent.tsx` (`redirectSystemPath`) to rewrite third-party or legacy URLs.
- Test with `xcrun simctl openurl booted "fitsana://workout/42"` and `npx uri-scheme open`.
- Prefer universal links for anything public.

## OTA updates (`expo-updates`)
- JS and asset fixes ship OTA; **native changes** (new modules, plugins, Info.plist, targets) need a store build. Use `runtimeVersion: { policy: 'fingerprint' }` to keep them compatible.
- Never ship OTA changes that alter the app's core purpose (App Review rule).
- Roll out gradually and keep a rollback plan. Use `Updates.useUpdates()` to show a gentle "Update ready — Restart" prompt instead of reloading mid-workout.

---

# Book 5: Journal (Expo/RN dev workflow)

- **Release-mode reality check:** `npx expo run:ios --configuration Release --device`. Never judge performance, launch time, or animations in dev mode.
- **Native launch args and env vars** still work in a development build. Edit the scheme in Xcode (`xed ios`):
  - `-NSDoubleLocalizedStrings YES` and `-NSShowNonLocalizedStrings YES` (native strings), `-AppleLanguages (es)`.
  - `NSZombieEnabled`. Diagnostics: Main Thread Checker, Address Sanitizer.
- **JS-side debug flags:** `EXPO_PUBLIC_FORCE_PRO=1`, `EXPO_PUBLIC_SKIP_ONBOARDING=1` in `.env.local`, read via `process.env.EXPO_PUBLIC_*`. These are inlined at build time, so **keep them out of production profiles** in `eas.json`.
```ts
export const Debug = { forcePro: __DEV__ && process.env.EXPO_PUBLIC_FORCE_PRO === '1' };
```
- **Info.plist via app.json** (`ios.infoPlist`):
  - `ITSAppUsesNonExemptEncryption`.
  - `UIWhitePointAdaptivityStyle` (`UIWhitePointAdaptivityStylePhoto` for photo apps, `…Video` for video).
  - `LSSupportsOpeningDocumentsInPlace`, `CFBundleDisplayName` via `name`.
  - Show `Application.nativeApplicationVersion` (`expo-application`) in Settings and attach it to feedback.
  - Verify with `plutil -p ios/<App>/Info.plist` after prebuild; `plutil -lint` checks syntax.
- **`xcrun simctl` cheatsheet** (works for any app):
```bash
xcrun simctl io booted recordVideo demo.mp4                          # App Store previews, bug repros (Ctrl+C)
xcrun simctl status_bar booted override --time 9:41 --batteryLevel 100 # clean screenshots
xcrun simctl openurl booted "fitsana://workout/42"                    # deep links
xcrun simctl push booted com.you.fitsana payload.json                 # push
xcrun simctl addmedia booted ~/Desktop/*.jpg                          # seed photos for Dreamshoot testing
xcrun simctl privacy booted reset all com.you.app                     # re-test permission prompts
xcrun simctl ui booted content_size accessibility-extra-extra-extra-large   # max Dynamic Type
xcrun simctl ui booted appearance dark
```
- **Memory:**
  - Xcode memory graph → `vmmap --summary App.memgraph | grep -i "image io"`, which exposes un-downsampled images.
  - In JS, Hermes heap snapshots (DevTools ▸ Memory).
- **EAS build profiles as "schemes":** `development` (dev client), `preview` (internal Release), `production`. Add per-locale or per-flag profiles via env.
- **Dev-only assets:** keep mock JSON and images in a `__dev__/` folder imported only under `if (__DEV__)`, so they're tree-shaken from production bundles. Verify with `npx expo export --dump-sourcemap` / bundle analyzers such as `expo-atlas`.
- **Focus (indie):**
  - Mindset: small daily blocks add up; it's a marathon.
  - Self-imposed ship cadence: every 2 weeks.
  - **Eat the frog** first: screenshots, privacy labels, paywall copy.
  - Show yourself grace.

---

# Best-in-class review checklist (Expo / RN)

Mark each item ✅, ⚠️, or ❌, and cite the section. **Run everything on a physical iPhone with a Release/TestFlight build** unless the item says otherwise.

### Product & design
- [ ] There's a one-sentence mission, and every feature in the release supports it. 1–2 hook features at most.
- [ ] Nothing feels "web":
  - native stack and native tabs
  - native header and large titles
  - native sheets
  - zeego/`UIMenu` menus
  - `Alert`/`ActionSheetIOS`
  - native `Switch` and date picker
  - SF Symbols via `expo-symbols`
  - no Android-style ripples or JS headers
- [ ] Copy is human: no raw errors, verb buttons, `Intl` plurals, numbers, and relative dates.
- [ ] Every screen has designed empty, error, loading, long-text, dark, and RTL states.

### Accessibility
- [ ] **VoiceOver on device** with Screen Curtain: the core tasks are completable from a cold launch (start a workout / generate and save a photo / subscribe / restore purchases).
- [ ] Every `Pressable` acting as a control has `accessibilityRole` + `accessibilityLabel`. Icon-only buttons are labeled. Section titles use `role="header"`.
- [ ] Rows are flattened (`accessible` + combined label), with inner actions exposed via `accessibilityActions`. Decorative images are hidden.
- [ ] Custom sheets and overlays use `accessibilityViewIsModal`, `onAccessibilityEscape`, and a visible close button. Status is announced with `announceForAccessibility`. `onMagicTap` is used where it fits.
- [ ] No gesture-only actions (RNGH swipes have button or action alternatives).
- [ ] **Largest Dynamic Type** (Settings ▸ Accessibility ▸ Larger Text max, or `simctl ui content_size`):
  - no clipping
  - rows switch to vertical
  - screens scroll
  - `allowFontScaling` isn't disabled
  - `maxFontSizeMultiplier` is used only where justified
- [ ] **Accessibility Inspector Audit** (simulator) is clean: labels, contrast, hit targets ≥44 pt.
- [ ] **Reduce Motion** on: Reanimated uses `ReduceMotion.System`, there's no parallax or confetti, and fade transitions are used.
- [ ] Reduce Transparency swaps blur and glass for opaque colors. Bold Text, Increase Contrast (`isDarkerSystemColorsEnabled`), and Smart Invert (`accessibilityIgnoresInvertColors` on media) are handled.
- [ ] Contrast is ≥4.5:1 (7:1 for small text), and nothing relies on color alone.
- [ ] Voice Control "Show names": labels are short and speakable.

### Navigation & layout
- [ ] ≤5 static tabs with SF Symbol plus label. Large titles collapse (`contentInsetAdjustmentBehavior="automatic"`).
- [ ] Modals only for focused tasks. Sheets use detents and a grabber. Cancel/Done are in the standard positions.
- [ ] Safe areas are respected. Swipe-back is never blocked by RNGH gestures. Keyboard never covers inputs (`react-native-keyboard-controller`).
- [ ] Layouts are width-driven (not `Platform.isPad`), and nothing breaks in iPad compatibility mode or on the smallest iPhone.

### Feel & performance (Release build only)
- [ ] Cold launch to an interactive first screen is about 400 ms on an older device:
  - Hermes is on.
  - The splash hides as soon as cached data is ready.
  - There are no heavy top-level imports.
  - Fonts are embedded.
  - `expo-updates` never blocks launch.
- [ ] Scrolling holds 60/120 fps on both the JS and UI threads (Perf Monitor):
  - FlashList with memoized rows
  - `expo-image` with explicit size, `recyclingKey`, and server thumbnails
  - Reanimated worklets, not `setState` animations
- [ ] Images are downsampled. Memory graph / `vmmap` shows no huge `Image IO` regions, and no listener leaks.
- [ ] Loading is truthful: determinate progress for AI generation and video downloads, copy updates after about 5 s, cached data shows instantly, list changes are animated.
- [ ] Haptics (`expo-haptics`) only for outcomes and snaps, with an in-app toggle.
- [ ] Micro-animations are under 1 s and purposeful.
- [ ] Undo toast or Recently Deleted for destructive actions.
- [ ] Context menus are native, consistent, and high-value, with destructive items last.
- [ ] **Low Power Mode** (`useLowPowerMode`) cuts animations, blur, prefetch, and background sync, and the app stays usable. Heavy processing pauses when the phone is hot.
- [ ] **Dark mode** looks right on every screen (`PlatformColor`/`DynamicColorIOS`, dark illustrations).

### Onboarding, monetization, trust
- [ ] Onboarding is quick, skippable, re-openable, and shown once (no flash). No sign-up wall before value. Sign in with Apple is offered if accounts exist.
- [ ] The paywall comes after a value moment. Free vs. Pro is clear. Trial timeline plus reminder notification. Close button is visible.
- [ ] Paywall copy matches intro eligibility.
- [ ] Restore Purchases, Manage Subscription, offer codes, and refund request all work.
- [ ] `expo-store-review` is asked only after success moments.
- [ ] Permissions are requested in context, with honest `infoPlist` strings and status re-checked each use. Limited Photos access is handled.
- [ ] Notifications are requested at a relevant moment (provisional considered), are timely, and route correctly both from a cold-start tap and when the app is warm.
- [ ] Secrets are in `expo-secure-store`. Sensitive screens are covered on `AppState` inactive. Privacy manifest, labels, and SDK audit are current. AI photo data retention is disclosed.
- [ ] Deep links are validated (zod), with no destructive actions from URLs. Universal links are set up (associatedDomains + AASA).
- [ ] User data export (CSV/JSON/PDF) via `expo-sharing`. Backend sync isn't treated as backup.

### Platform integration
- [ ] At least one marquee iOS feature per release, chosen from: a widget (`expo-widgets` or `@bacons/apple-targets`), a Live Activity for active workouts or generation progress, App Intents/Shortcuts for the top 1–3 actions (`expo-app-intents` alpha or Swift), Quick Actions (`expo-quick-actions`), a share extension (Dreamshoot), Spotlight.
- [ ] Widgets have `containerBackground`, selective updates, and signed-out/redacted states. Users are taught how to add them.
- [ ] All entry points (notifications, widgets, intents, quick actions, Spotlight, URLs) go through expo-router paths.
- [ ] SF Symbols scale with `fontScale`. Live Photos display live (`expo-live-photo`).
- [ ] Internationalized: `expo-localization` + i18n, `start`/`end` styles, `Intl` formatting, localized `infoPlist` strings via `locales`, RTL tested.
- [ ] OTA policy: `runtimeVersion` fingerprint, no native changes shipped OTA, and a non-disruptive restart prompt.

### Release hygiene
- [ ] Tested matrix:
  - VoiceOver (device)
  - largest and smallest Dynamic Type
  - Reduce Motion
  - Reduce Transparency
  - dark mode
  - Low Power Mode
  - RTL/pseudo-long locale
  - Airplane mode / offline
  - oldest supported iPhone
  - **Release build**
- [ ] `ITSAppUsesNonExemptEncryption` is set. The version (`expo-application`) shows in Settings.
- [ ] `EXPO_PUBLIC_*` debug flags and dev assets are excluded from the production profile.
- [ ] Clean screenshots and previews come from `simctl` (status bar override, recordVideo).
- [ ] Website, press kit, AASA, Open Graph, and Smart App Banner are current.

---
*Attribution: principles paraphrased and condensed from Jordan Morgan, "A Best-in-Class iOS App" (58th ed.),
https://www.bestinclassiosapp.com, translated to Expo/React Native by the skill author. Package names and statuses were checked on
npm/docs.expo.dev on 2026-11-30 (Expo SDK 58 current); re-verify for your SDK. Items marked ⚠️ are alpha, experimental, community-maintained, or unverified.*
