import * as OTPAuth from 'otpauth'

export function totp(secret: string, email: string) {
  return new OTPAuth.TOTP({
    issuer: 'Black Lion Prod',
    label: email,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secret),
  })
}

export function nouveauSecret(): string {
  return new OTPAuth.Secret({ size: 20 }).base32
}
