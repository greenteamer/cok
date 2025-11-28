/**
 * JWT token operations
 *
 * Handles JWT token creation and validation using jsonwebtoken library
 */

open Auth_Types

/**
 * Sign a JWT token for a user
 *
 * @param user - User to create token for
 * @param config - Token configuration (secret, expiry)
 * @returns Result containing JWT string or error
 */
@genType
let sign = async (user: user, config: tokenConfig): authResult<string> => {
  try {
    // Note: exp and iat are automatically set by jsonwebtoken based on expiresIn option
    let payload = {
      "userId": user.id,
      "role": roleToString(user.role),
    }

    let token = await Jsonwebtoken.signAsync(
      payload,
      config.secret,
      {expiresIn: config.expiresIn},
    )

    Ok(token)
  } catch {
  | exn => {
      let message = switch JsExn.fromException(exn) {
      | Some(jsExn) => JsExn.message(jsExn)->Option.getOr("Failed to sign token")
      | None => "Failed to sign token"
      }
      Error(ConfigurationError(message))
    }
  }
}

/**
 * Verify and decode a JWT token
 *
 * @param token - JWT token string
 * @param secret - Secret key for verification
 * @returns Result containing token payload or error
 */
@genType
let verify = async (token: string, secret: string): authResult<tokenPayload> => {
  try {
    let decoded = await Jsonwebtoken.verifyAsync(token, secret)

    // Convert role string back to role type
    let role = switch roleFromString(decoded.role) {
    | Some(r) => r
    | None => User // Default to User if invalid role
    }

    Ok({
      userId: decoded.userId,
      role: role,
      exp: decoded.exp,
      iat: decoded.iat,
    })
  } catch {
  | exn => {
      let message = switch JsExn.fromException(exn) {
      | Some(jsExn) => JsExn.message(jsExn)->Option.getOr("")
      | None => ""
      }
      if String.includes(message, "expired") {
        Error(TokenExpired)
      } else if String.includes(message, "invalid") {
        Error(InvalidToken)
      } else {
        Error(InvalidToken)
      }
    }
  }
}

/**
 * Convenience: Validate token and return user
 *
 * @param token - JWT token string
 * @param secret - Secret key for verification
 * @returns Result containing user or error
 */
@genType
let validateAndGetUser = async (token: string, secret: string): authResult<user> => {
  let payloadResult = await verify(token, secret)
  switch payloadResult {
  | Ok(payload) =>
    Ok({
      id: payload.userId,
      name: "",
      email: "",
      role: payload.role,
    })
  | Error(err) => Error(err)
  }
}
