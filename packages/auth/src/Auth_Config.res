/**
 * Configuration management
 *
 * Manages environment-based configuration for authentication
 */
open Auth_Types

// Node.js process.env binding
@val external env: Dict.t<string> = "process.env"

/**
 * Load JWT configuration from environment variables
 *
 * Expects:
 * - JWT_SECRET (required)
 * - JWT_EXPIRES_IN (optional, defaults to "24h")
 *
 * @returns Result containing token config or configuration error
 */
@genType
let loadTokenConfig = (): authResult<tokenConfig> => {
  switch env->Dict.get("JWT_SECRET") {
  | None => Error(ConfigurationError("JWT_SECRET environment variable is not set"))
  | Some(secret) => {
      Console.log2("env: ", env)
      let expiresIn = env->Dict.get("JWT_EXPIRES_IN")->Option.getOr("24h")

      Ok({
        secret,
        expiresIn,
      })
    }
  }
}
