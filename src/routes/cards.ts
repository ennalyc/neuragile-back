import { Router } from "express"
import { prisma } from "../prisma"
import { requireAuth } from '../middleware/auth'

const router = Router();

router.get("/cards", requireAuth, async (req, res) => {
  try {
    const items = await prisma.collectionItem.findMany({
      where: {
        collection: {
          userId: req.userId,
        },
      },
      include: {
        collection: true, 
    }})

    res.json(items)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

export default router;