---
description: Review this branch against the default branch, then end with the session-rail JSON findings block
---

Review the whole branch against the default branch. Fix what should be fixed. Commit the fixes.

End the final message with a ```json block that includes the run token from the session-rail review note:

{"run":"<token>","findings":[{"summary":"...","short_summary":"...","file":"...","line":1,"outcome":"fixed"|"skipped"|"no_change_needed"}]}

An empty findings list is fine when there is nothing to report. The token is required or the review is not recorded.
