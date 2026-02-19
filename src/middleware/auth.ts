import { verifySessionToken } from "../auth/session"

export async function requireAuth(req, res, next) {
  const token = req.cookies?.session
  if (!token) return res.status(401).json({ error: "Not authenticated" })
      console.log("Incoming cookies:", req.headers.cookie)

  try {
    const payload = await verifySessionToken(token)
    req.userId = payload.userId
    next()
  } catch {
    return res.status(401).json({ error: "Invalid session" })
  }
}
