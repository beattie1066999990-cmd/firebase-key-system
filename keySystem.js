export async function validateKey(key, userId, ipAddress) {
  const doc = await db.collection("keys").doc(key).get();

  if (!doc.exists) return false;

  const data = doc.data();
  const now = new Date();

  // Fail if expired
  if (data.expiresAt.toDate() < now) return false;

  // Fail if already used by a different IP
  if (data.ip && data.ip !== ipAddress) {
    return false;
  }

  // Mark as used if not already
  if (!data.used) {
    await db.collection("keys").doc(key).update({
      used: true,
      userId,
      ip: ipAddress,
    });
  }

  return true;
}