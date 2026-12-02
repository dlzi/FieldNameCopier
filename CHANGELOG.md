# Changelog

## 1.0.2
- Externalized JavaScript to `FieldNameCopier.js` loaded via `$config->scripts` with config passed via `$config->js()` (removes `Page::render` hook and `str_replace('</body>', ...)`).
- Restricted module activation to logged-in users on non-AJAX, non-CLI admin pages.
- Changed default modifier key to `Shift` for cross-platform reliability (prevents macOS `Ctrl+click` context menu conflict) and prevented native `Shift+click` text range selection on `mousedown`.
- Fixed field name resolution for Repeaters/context-renamed fields (`data-id`), system fields (`wrap_*`), Repeater item headers, unnamed wrappers, and multi-value inputs (`[]`).
- Excluded interactive header elements (`a`, `button`, `input`, `.InputfieldHeaderAction`, `.InputfieldRepeaterItemControls`) from click interception.
- Fixed clipboard rejection fallback and accurate toast confirmation; reused a single toast element with timer/RAF cancellation.
- Switched to non-static `getModuleConfigInputfields(InputfieldWrapper $inputfields)`, allowlisted `modifier_key`, marked `modifier_key` required, and added `PHP>=7.1.0` to module requirements.

## 1.0.1
- Initial release.
