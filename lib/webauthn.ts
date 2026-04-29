function bufferToBase64Url(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}


function base64UrlToBuffer(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function randomChallenge(length = 32) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

export async function handleBiometricAuth(mode: 'register' | 'login', userId: string, userEmail: string) {
  if (typeof window === 'undefined' || !window.PublicKeyCredential) {
    throw new Error('WebAuthn tidak tersedia pada browser ini.');
  }

  // Catatan produksi: challenge harus dibuat dan diverifikasi oleh server.
  const challenge = randomChallenge();

  if (mode === 'register') {
    const credential = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'KOGRAPAY' },
        user: {
          id: new TextEncoder().encode(userId),
          name: userEmail,
          displayName: userEmail
        },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred'
        },
        timeout: 60_000,
        attestation: 'none'
      }
    });

    if (!credential) throw new Error('Pendaftaran biometrik dibatalkan.');
    localStorage.setItem('kograpay_webauthn_id', credential.id);
    return { id: credential.id, rawId: bufferToBase64Url((credential as PublicKeyCredential).rawId) };
  }

  const allowCredentialId = localStorage.getItem('kograpay_webauthn_id');
  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge,
      userVerification: 'required',
      timeout: 60_000,
      allowCredentials: allowCredentialId
        ? [{ type: 'public-key', id: base64UrlToBuffer(allowCredentialId) }]
        : undefined
    }
  });

  if (!assertion) throw new Error('Login biometrik dibatalkan.');
  return { id: assertion.id, rawId: bufferToBase64Url((assertion as PublicKeyCredential).rawId) };
}
