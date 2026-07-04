# Manual Test Checklist

## Preparation

- Clear local storage in WeChat DevTools before the first full run.
- Use a valid map-capable appid if you want to verify real map selection.

## Home Flow

- Open the app and verify the home page shows a destination trigger instead of permanent city cards.
- Open the city picker, search for an existing city, and verify it can be selected.
- Search for a missing city name and verify the empty state appears.
- Verify start and end date pickers work.
- Select an end date earlier than the start date and verify the exact toast `结束日期不能早于开始日期`.
- Select a range longer than 7 days and verify the exact toast `当前最多支持 7 天行程`.

## Plan Type Flow

- Create a 1-day plan and verify the plan-type page shows four options: 特种兵, 轻松游, 品质游, 自定义路线.
- Create a 7-day plan and verify the plan-type page still opens normally.
- Tap each plan type once and verify it opens the editor.
- For template plans with sparse data, verify the toast `该城市推荐地点较少，请通过地图补充地点` can appear and the editor still opens.

## Editor Flow

- For a custom route, verify the editor opens with date tabs and three time periods: 上午, 下午, 晚上.
- For a multi-day route, switch between date tabs and verify each day keeps its own places.
- Use `地图补点`, cancel the map picker, and verify nothing changes.
- Use `地图补点`, choose a place, cancel the day action sheet, and verify nothing changes.
- Add one POI successfully and verify it appears under a suggested time period.
- Add the same POI again and verify the exact toast `该地点已在行程中`.
- Use 上移 and 下移 inside one time period and verify order updates.
- Use 前一天 and 后一天 and verify the place moves across dates.
- Use 换时段 and verify the place moves between 上午/下午/晚上.
- Delete one place and verify it disappears.
- Try entering detail with fewer than 2 places and verify the exact toast `请至少添加 2 个地点`.

## Detail And Save Flow

- Enter the detail page with 2 or more places and verify:
  - city and plan type summary renders
  - every day renders separately
  - every time period renders separately
  - segment text appears for time periods with at least 2 places
- Tap `查看地图` for one place and verify map navigation opens.
- Tap `继续修改路线`, return to the editor, adjust one place, and come back to detail.
- Tap `保存路线` and verify the route stays on detail and becomes a saved view.
- Return to the home page and verify the saved route appears only once.
- Save the same future plan again after editing and verify the existing home card updates instead of duplicating.

## Draft Recovery And Classification

- Start a plan, add places, leave without saving, and return home.
- Verify the `继续上次编辑` card appears.
- Start a new plan while a draft exists and verify the modal offers to continue editing or discard.
- Save one future-dated route and verify it appears under `未来计划`.
- Save one past-dated route and verify it appears under `历史行程`.

## Legacy Compatibility

- Manually seed or keep one legacy single-day saved record from the old structure.
- Reopen it from the home page and verify it can still be read in the new detail page.
