# Workflow: School Verification & Audit — SchoolDekho

This document outlines the operational process through which platform verification officers review, verify, and make determinations on institutional dossiers.

---

## 1. Verification Flowchart

```mermaid
flowchart TD
    Queue(["Admin Queue (/admin/applications)"]) --> SelectApp["Select School Dossier"]
    SelectApp --> InspectPage["Audit Page (/admin/applications/[id])"]
    
    InspectPage --> InspectDocs["Inspect Statutory Certificates in Vault"]
    InspectPage --> InspectFees["Verify Declared Tuition & Fee Schedule"]
    InspectPage --> InspectCampus["Audit Acreage, Facilities & Safety"]
    
    InspectDocs & InspectFees & InspectCampus --> OpenDecision["Click 'Execute Audit Decision'"]
    
    OpenDecision --> SelectOutcome{"Select Decision"}
    
    SelectOutcome -->|All Compliant| ApproveAction["Select 'APPROVE' (Optional Remarks)"]
    SelectOutcome -->|Deficiencies Noted| CorrectionAction["Select 'ACTION_REQUIRED' (Mandatory Specific Reason)"]
    SelectOutcome -->|Disqualified / Fraud| RejectAction["Select 'REJECT' (Mandatory Specific Reason)"]
    
    ApproveAction & CorrectionAction & RejectAction --> ConfirmGate{"Confirmation Dialog"}
    ConfirmGate -->|Confirmed| Execute["executeApplicationReviewDecision in Prisma $transaction"]
    
    Execute --> UpdateSchool["Update School.status"]
    Execute --> RecordReview["Create VerificationReview Entry"]
    Execute --> LogHistory["Create ApplicationStatusHistory Entry"]
    
    UpdateSchool --> Revalidate["Trigger Next.js Path Revalidations"]
```

---

## 2. Auditor Verification Checklist

When reviewing a school application, the verification officer executes four mandatory compliance checks:

1. **Affiliation Validity Check**:
   - Verify school code against the relevant board registry (Cambridge Assessment International Education, IB World Schools, Federal Board FBISE, or Aga Khan Board AKU-EB).
   - Ensure the school name on the affiliation grant order matches the registered applicant name.
2. **PEIRA / Provincial Education Department NOC**:
   - Check that the registration / No Objection Certificate is issued by the competent authority (PEIRA in Islamabad, DIRPIS in Sindh, or District Registration Authority in Punjab/KPK).
3. **Rescue 1122 / Civil Defence Fire Clearance**:
   - Confirm certificate is issued by Rescue 1122 or Civil Defence Directorate and has not lapsed.
4. **Fee Transparency Audit**:
   - Verify that tuition schedules itemize quarterly installments and do not obscure capital development donations.
