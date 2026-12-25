// Keep staff checks consistent with Firestore and Storage. Existing profiles
// without the optional flag remain valid. A malformed flag never grants access.
function activeProfile(snapshot) {
  if (!snapshot.exists) return false;
  const data = snapshot.data();
  return Boolean(data) && (!Object.hasOwn(data, "activo") || data.activo === true);
}

async function isCallerAdmin(db, uid) {
  return activeProfile(await db.collection("admins").doc(uid).get());
}

async function isCallerAdminOrDirectivo(db, uid) {
  const [admin, directivo] = await Promise.all([
    db.collection("admins").doc(uid).get(),
    db.collection("directivos").doc(uid).get(),
  ]);
  return activeProfile(admin) || activeProfile(directivo);
}

function isSessionError(error) {
  return ["auth/id-token-expired", "auth/argument-error", "auth/id-token-revoked",
    "auth/invalid-id-token", "auth/user-disabled", "auth/user-not-found"].includes(error?.code);
}

module.exports = {isCallerAdmin, isCallerAdminOrDirectivo, isSessionError};
