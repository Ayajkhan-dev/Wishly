async function json(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

export async function getSurprise(id) {
  return json(await fetch(`/api/surprises/${encodeURIComponent(id)}`));
}

// One multipart request (fields + photos), so a failed create never leaves orphan photos on the server.
export async function publishSurprise(draft, blobs) {
  const payload = {
    occasion: draft.occasion,
    receiverName: draft.receiverName,
    senderName: draft.senderName,
    age: draft.showNumber ? draft.age : null,
    message: draft.message,
    reasons: draft.reasons,
    secret: draft.secret,
    theme: draft.theme,
    unlockAt: draft.unlockAt ? new Date(draft.unlockAt).toISOString() : null,
  };
  const fd = new FormData();
  fd.append("payload", JSON.stringify(payload));
  blobs.forEach((b, i) => fd.append("photos", b, `photo-${i}.jpg`));
  return json(await fetch("/api/surprises", { method: "POST", body: fd })); // -> { id, manageToken }
}

export async function getManage(id, token) {
  return json(await fetch(`/api/manage/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`));
}

export async function deleteSurprise(id, token) {
  return json(await fetch(`/api/manage/${encodeURIComponent(id)}`, { method: "DELETE", headers: { "x-manage-token": token } }));
}
