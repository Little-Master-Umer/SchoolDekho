# File Storage Architecture — SchoolDekho

SchoolDekho uses the Firebase Storage bucket associated with the Android Firebase project for campus images and private verification documents.

## 1. Verification Document Uploads

The registration and correction forms validate files in the browser before uploading:

- Accepted MIME types: PDF, JPEG, PNG.
- Maximum file size: 10 MiB.
- Storage path: `private-documents/{uid}/{generatedFileName}`.
- Firestore stores only `docType`, `fileName`, `fileSizeKb`, `status`, optional `flagNote`, and the private `storageKey`. It does not store a download URL.

`storage.rules` restricts reads to the owning user or an administrator and validates upload size/type. Firebase download URLs must not be copied into public school records. The administrator dossier currently shows private document metadata/storage references but does not yet provide an authenticated document viewer/download action.

## 2. Campus Images

Campus images are uploaded to `school-images/{uid}/{imageKey}`. The image key is stored in `heroImageKey` and `galleryImageKeys`; public school mirrors expose only those public image keys. Reads are public because approved profile photos are public content.

## 3. Rules Deployment

The deployment mapping in `firebase.json` assigns `storage.rules` to the project's default Storage bucket. Before deploying `firestore.rules` or `storage.rules`, verify the admin/representative permissions against the Android client and test the Firestore rules in the Firebase Emulator Suite. The current security files are not deployed automatically by the application.
