# Workflow: Public Listing Publication — SchoolDekho

This document details the publication rules, cache invalidation protocols, and unlisting triggers governing SchoolDekho.

---

## 1. The Publication Gate

The SchoolDekho marketplace enforces an absolute publication rule:

> [!CRITICAL]
> **Zero Unapproved Visibility Guarantee**: An institution can only appear in public search results (`/schools`), featured collections (`/`), or resolve its dynamic profile (`/schools/[slug]`) if and only if its status is strictly `APPROVED`.

```text
Status == 'APPROVED'  ──► Visible in Search, Featured, and Public Profile
Status != 'APPROVED'  ──► Completely Hidden, Profile yields 404 Not Found
```

---

## 2. Dynamic Unlisting & Suspension

An approved institution may be unlisted at any time by an administrator:
1. **Administrative Suspension**: If an institution fails ongoing audit checks, incurs statutory fee cap penalties, or is involved in regulatory disputes, an administrator issues a `SUSPEND` decision via `/admin/applications/[id]`.
2. **Immediate Cache Busting**: The Server Action invokes Next.js `revalidatePath('/schools')` and `revalidatePath('/schools/[slug]')`, immediately purging server caches.
3. **Public Concealment**: Subsequent visitor requests to `/schools/[slug]` immediately return `notFound()`.
