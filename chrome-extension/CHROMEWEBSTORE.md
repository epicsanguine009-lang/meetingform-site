# Chrome Web Store Listing — meetingform.site Companion

> Last Updated: 2026-12-22

## Store Listing

**Extension Name**
meetingform.site Companion

**Short Description**
Quickly copy meeting booking links, create intake forms, and approve or decline incoming meeting requests from Chrome's side panel.

**Detailed Description**
Keep your meeting forms and incoming scheduling requests one click away from any browser tab.

Key features:
Copy shareable meeting booking links in one click while replying to emails or messages
Create new meeting forms with custom durations, formats, and link slugs directly from the side panel
Review incoming meeting requests, check attendee agendas, and approve or decline time slots without leaving your current tab
Download ready-to-import calendar invites (.ics) or copy formatted meeting briefs
See your pending meeting request count at a glance on the toolbar badge

How to use it:
1. Click the meetingform.site toolbar icon (or press Ctrl+Shift+M / Cmd+Shift+M) to open the side panel.
2. Copy any active meeting form link or launch its booking page in a new tab.
3. Switch to the Inbox tab to approve, decline, or export incoming meeting requests.
4. Open Settings to connect your meetingform.site workspace URL or use offline local storage.

Privacy & permissions:
The extension only connects to your configured meetingform.site workspace and stores your forms, settings, and cached requests locally in your browser. It never reads or tracks your browsing history or unrelated webpages.

Support:
Visit https://meetingform.site for help and documentation.

**Category**
Productivity

**Single Purpose**
Manage meetingform.site booking links and incoming meeting requests from Chrome's side panel.

**Primary Language**
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 2 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | |
| Small Promo Tile [RECOMMENDED] | 440×280 | ⬜ Not created | |

### Screenshot Notes
- Screenshot 1: Chrome browser showing the meetingform.site side panel open on the Forms tab with booking links and quick-create drawer.
- Screenshot 2: Side panel open on the Inbox tab showing pending meeting requests with Approve, Decline, Copy Brief, and `.ics` actions.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `sidePanel` | permissions | Displays the meetingform.site Forms, Inbox, and Settings workspace in Chrome's side panel alongside the user's active tab. |
| `storage` | permissions | Saves the user's meeting forms, cached meeting requests, and workspace URL settings locally so the side panel loads instantly and works offline. |
| `alarms` | permissions | Periodically refreshes pending meeting requests every 5 minutes so the toolbar badge count stays current. |
| `contextMenus` | permissions | Adds right-click shortcuts to open the meetingform.site side panel or launch the user's primary meeting booking form in a new tab. |
| `notifications` | permissions | Shows brief confirmation alerts when the user triggers a right-click context menu action (such as opening their primary booking form). |
| `https://meetingform.site/*` | host_permissions | Connects to the user's meetingform.site workspace API to sync meeting forms and approve or decline incoming meeting requests. |
| `http://localhost:8080/*` | host_permissions | Allows developers and self-hosted users to connect the side panel to a local meetingform.site preview server. Remove before public store release if only production hosting is needed. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** Yes (stored locally and synced only with the user's configured meetingform.site workspace)

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | Yes (attendee names/emails in meeting requests) | Only to user's configured workspace URL | Display and manage incoming meeting requests | No |
| Health info | No | No | — | No |
| Financial info | No | No | — | No |
| Authentication info | No | No | — | No |
| Personal communications | No | No | — | No |
| Location | No | No | — | No |
| Web history | No | No | — | No |
| User activity | No | No | — | No |
| Website content | No | No | — | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
`https://meetingform.site/privacy` *(Host a public privacy policy page before Chrome Web Store submission.)*

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name**: meetingform.site
**Contact Email**: *(Add your developer support email before submission)*
**Support URL**: `https://meetingform.site`
**Homepage URL**: `https://meetingform.site`

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-12-22 | Initial Manifest V3 release: side panel Forms manager, Inbox approval workflow, `.ics` export, toolbar badge sync, and right-click shortcuts. | Draft |

## Review Notes

### Known Issues / Limitations
- Before submitting to the Chrome Web Store, remove `http://localhost:8080/*` from `host_permissions` in `manifest.json` if you only want production `https://meetingform.site/*` access, and host the Privacy Policy URL publicly.
