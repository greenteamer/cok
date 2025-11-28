/**
 * Jsonwebtoken bindings for ReScript
 *
 * External bindings to the jsonwebtoken Node.js library
 */
type signOptions = {expiresIn: string}
type signOptions2 = {expiresIn: string}

type jwtPayload = {
  userId: string,
  role: string,
  exp: int,
  iat: int,
}

// Import jsonwebtoken as default
type t

@module("jsonwebtoken")
external jwt: t = "default"

@send
external sign: (t, 'a, string, signOptions) => string = "sign"

@send
external verify: (t, string, string) => jwtPayload = "verify"

let signAsync = (payload, secret, options) => {
  Promise.make((resolve, _reject) => {
    resolve(jwt->sign(payload, secret, options))
  })
}

let verifyAsync = (token, secret) => {
  Promise.make((resolve, reject) => {
    try {
      resolve(jwt->verify(token, secret))
    } catch {
    | exn => reject(exn)
    }
  })
}
