import { Router } from "express"
import bcrypt from "bcrypt"
import { prisma } from "../prisma"
import { createSessionToken } from "../auth/session"

const router = Router()

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: "Missing fields" })

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) return res.status(409).json({ message: "Email already exists" })

    const hash = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { email, password: hash },
      select: { id: true, email: true },
    })

    const token = await createSessionToken(user.id.toString())
    res.cookie('session', token, {
    httpOnly: true,
    secure: false,      
    sameSite: 'lax',   
    path: '/',
  })

    res.status(201).json(user)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error." })
  }
})

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: "Missing fields" })

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, password: true },
    })

    if (!user) return res.status(401).json({ message: "Invalid credentials" })
    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword) return res.status(401).json({ message: "Invalid credentials" })

    const token = await createSessionToken(user.id.toString())
    res.cookie('session', token, {
    httpOnly: true,
    secure: false,      
    sameSite: 'lax',  
    path: '/',
  })

    res.status(200).json({ id: user.id, email: user.email })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error." })
  }
})

router.post("/logout", (_req, res) => {
  res.clearCookie("session", { path: "/" })
  res.json({ ok: true })
})

export default router
