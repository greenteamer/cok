/**
 * Password hashing and verification utilities
 *
 * Wraps bcrypt for password operations with proper error handling
 */

open Auth_Types

/**
 * Hash a plain text password
 *
 * @param password - Plain text password to hash
 * @param saltRounds - Number of salt rounds (default: 10)
 * @returns Result containing hashed password or error
 */
@genType
let hash = async (password: string, ~saltRounds: int=10): authResult<string> => {
  try {
    let hashed = await Bcrypt.hashAsync(password, saltRounds)
    Ok(hashed)
  } catch {
  | exn => {
      let message = switch JsExn.fromException(exn) {
      | Some(jsExn) => JsExn.message(jsExn)->Option.getOr("Failed to hash password")
      | None => "Failed to hash password"
      }
      Error(ConfigurationError(message))
    }
  }
}

/**
 * Compare password with hash
 *
 * @param password - Plain text password
 * @param hash - Password hash from database
 * @returns Result containing boolean match result or error
 */
@genType
let compare = async (password: string, hash: string): authResult<bool> => {
  try {
    let isMatch = await Bcrypt.compareAsync(password, hash)
    Ok(isMatch)
  } catch {
  | exn => {
      let message = switch JsExn.fromException(exn) {
      | Some(jsExn) => JsExn.message(jsExn)->Option.getOr("Failed to compare passwords")
      | None => "Failed to compare passwords"
      }
      Error(ConfigurationError(message))
    }
  }
}

/**
 * Verify password or return error
 *
 * @param password - Plain text password
 * @param hash - Password hash from database
 * @returns Ok(()) if password matches, InvalidCredentials error if not
 */
@genType
let verify = async (password: string, hash: string): authResult<unit> => {
  let compareResult = await compare(password, hash)
  switch compareResult {
  | Ok(true) => Ok()
  | Ok(false) => Error(InvalidCredentials)
  | Error(err) => Error(err)
  }
}
