/**
 * Bcrypt bindings for ReScript
 *
 * External bindings to the bcrypt Node.js library
 */

@module("bcrypt")
external hash: (string, int) => promise<string> = "hash"

@module("bcrypt")
external compare: (string, string) => promise<bool> = "compare"

let hashAsync = hash
let compareAsync = compare
