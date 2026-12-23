# Workflow: School Onboarding — SchoolDekho

This document outlines the step-by-step onboarding lifecycle for school representatives submitting an application.

---

## 1. Onboarding Sequence Flowchart

```mermaid
flowchart TD
    Start(["School Rep visits /school/register"]) --> Step1["Step 1: Fill Identity & Affiliation"]
    Step1 --> Step2["Step 2: Fill Campus Location & Contacts"]
    Step2 --> Step3["Step 3: Define Grades & Fee Schedule"]
    Step3 --> Step4["Step 4: Upload Statutory Certificates"]
    Step4 --> Step5["Step 5: Review & Authorize"]
    Step5 --> Submit{"Click Submit"}
    
    Submit -->|Client Validation Fails| FixErrors["Display Inline Validation Feedback"]
    FixErrors --> Step1
    
    Submit -->|Valid| FirebaseRepository["Submit through authenticated Firebase application repository"]
    FirebaseRepository --> ZodValidation{"Validate Android-shared Firestore contract"}
    
    ZodValidation -->|Invalid| ActionError["Return Error Message"]
    ActionError --> Step5
    
    ZodValidation -->|Valid| Transaction["Write school record and initial status history"]
    Transaction --> SetStatus["Set status = 'SUBMITTED' in the named Firestore database"]
    SetStatus --> SuccessScreen["Display Confirmation & Redirect to Portal"]
    SuccessScreen --> RepPortal(["Representative Portal (/school/application)"])
```

---

## 2. Detailed Step Walkthrough

1. **Identity & Board Affiliation**: Representative provides registered school name, motto, comprehensive narrative description, educational board, format, gender policy, and founding year.
2. **Campus Logistics & Contacts**: Physical address, five-digit postal code, phone, official email, and photographic cover.
3. **Offerings & Fees**: Declares minimum and maximum annual tuition, selects grades offered and signature facilities.
4. **Statutory Compliance Vault**: Uploads board affiliation grant, state education NOC, and fire clearance.
5. **Review & Formal Submission**: Summary review and Firestore-contract validation before dispatching to the verification committee.
