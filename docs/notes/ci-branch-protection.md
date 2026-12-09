# Make CI a required check on `main` (repo admin, once)

1. GitHub → **Settings → Branches → Add branch ruleset** (or *Add classic branch protection rule*), target `main`.
2. ✅ **Require a pull request before merging** (1 approval).
3. ✅ **Require status checks to pass** → add **`test`** (the job name in `.github/workflows/ci.yml`; it shows up after CI has run once).
4. ✅ **Block force pushes**. Save.
5. Check: a PR with a failing test cannot be merged. Screenshot the rule for the Session 4 evidence.
