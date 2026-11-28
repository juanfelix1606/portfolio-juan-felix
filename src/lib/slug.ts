import { customAlphabet } from "nanoid";
const generate = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", 7);
export function generateSlug() { return generate(); }
